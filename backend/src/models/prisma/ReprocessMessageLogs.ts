import { Request, Response } from "express";
import { prisma } from "../../prisma/client";
import { handleMessage } from "../../services/BaileysServices/WbotServices/wbotMessageListener";
import { getIO } from "../../libs/socket";
import { UpdateMessageLogs } from "./UpdateMessageLogs";
import ShowWhatsAppService from "../../services/WhatsappService/ShowWhatsAppService";
import * as Sentry from "@sentry/node";
import { logger } from "../../utils/logger";

export class ReprocessMessageLogs {
    async handle(request: Request, response: Response) {
        const { messageLogId} = request.params;
        const io = getIO();
         const messageLog = await prisma.messageLog.findUnique({
            where: {id:messageLogId},

        })
        try {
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
            while (!ticketId && i < 4 && messageLog.messageType) {
                await new Promise(r => setTimeout(r, 1500));
                ticket = await handleMessage(JSON.parse(messageLog.jsonValue), messageLog.whatsappId, whatsapp)
                ticketId = ticket?.id;
                ticketUuid = ticket?.uuid;
                if (ticketId) {
                    const messageLogUpdated = await updateLog.execute({
                        id: messageLog.id,
                        ticketId,
                        ticketUuid,
                        timeInProcess
                    })
                    io.emit("messageLog", {
                        action: "update",
                        messageLog: messageLogUpdated
                      });
                }
                i++
            }
        }



        } catch (error) {
            Sentry.captureException(error)
            logger.error(error)
        }


        return response.json({ messageLogId })

    }
}
