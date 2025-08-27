import { getIO } from "../libs/socket";
import { UpdateMessageLogs } from "../models/prisma/UpdateMessageLogs";
import { handleMessage } from "../services/BaileysServices/WbotServices/wbotMessageListener";
import { logCapture } from "../services/MessageLogServices/logCaptureService";
import { logger } from "../utils/logger";
import { Worker } from 'bullmq';
import ShowWhatsAppService from "../services/WhatsappService/ShowWhatsAppService";
import path from "path";

const ConsumerReceivedMessage = new Worker(`receiveMessages-${process.env.DB_NAME}`, async job => {
  const io = getIO();

  try {

    const logsDir = path.join(__dirname, '../../logs/messages');
    const fs = require('fs'); // Importando o módulo fs
    const logFilePath = path.join(logsDir, job.data.message.key.id + ".log"); // Caminho completo do arquivo de log



  //  messageLogger(job?.data?.message?.key?.id).info(`Mensagem entrou na fila de processamento`)
    const messageLog = await logCapture(job.data.message, job.data.whatsappId)
    io.emit("messageLog", {
      action: "create",
      messageLog
    });
    //messageLogger(job?.data?.message?.key?.id).info(`Mensagem gravou o log com sucesso`)
    const processInit = new Date().getTime()
    const whatsapp = await ShowWhatsAppService(messageLog.whatsappId)
    let ticket = await handleMessage(JSON.parse(messageLog.jsonValue), messageLog.whatsappId, whatsapp)
    const processExit = new Date().getTime()
    const timeInProcess = processExit - processInit
    const updateLog = new UpdateMessageLogs()
    let ticketId = ticket?.id
    let ticketUuid = ticket?.uuid
    if (ticketId) {

      const messageLogUpdated = await updateLog.execute({
        id: messageLog.id,
        ticketId,
        ticketUuid,
        timeInProcess,
      })
      io.emit("messageLog", {
        action: "update",
        messageLog: messageLogUpdated
      });
    }
    else {
      let i = 0
      while (!ticketId && i <= 3 && messageLog.messageType) {
        await new Promise(r => setTimeout(r, 1500));
        ticket = await handleMessage(JSON.parse(messageLog.jsonValue), messageLog.whatsappId, whatsapp)
        ticketId = ticket?.id;
        ticketUuid = ticket?.uuid;
        if (ticketId) {

          const messageLogUpdated = await updateLog.execute({
            id: messageLog.id,
            ticketId,
            ticketUuid,
            timeInProcess,

          })
          io.emit("messageLog", {
            action: "update",
            messageLog: messageLogUpdated
          });
        }

        if (!ticket && i === 3) {

          logger.error("ERRO ao tentar processar pela terceira vez a mensagem");
          //process.exit(0)
        }
        i++
      }

    }
    await new Promise(r => setTimeout(r, 150));
    if (fs.existsSync(logFilePath)) {
      fs.unlinkSync(logFilePath);
    }
  } catch (error) {
    logger.error(error)
  }
});

export default ConsumerReceivedMessage



