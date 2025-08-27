import gracefulShutdown from "http-graceful-shutdown";
import app from "./app";
import {  initIO } from "./libs/socket";
import { logger } from "./utils/logger";
import { StartAllWhatsAppsSessions } from "./services/WhatsappService/StartAllWhatsAppsSessions";
import ConsumerReceivedMessage from "./jobs/ConsumerReceivedMessage";
import { getDbMessageLogExists } from "./prisma/managerDbMessageLogs";
import cronJobs from "./jobs/CronJobs";
import Ticket from "./models/Ticket";
import { Op } from "sequelize";
let delay = 0
let timeOut = process.env.PORT.substr(-1)
if (process.env.DELAY_START_SERVER_SECONDS) {
  delay = (parseInt(process.env.DELAY_START_SERVER_SECONDS) + parseInt(timeOut)) * 1000
} else {
  delay = (parseInt(timeOut) + 1) * 3000
}
//logger.info(`Aguardando atraso na inicializacao de: ${delay / 1000} seg`);
setTimeout(() => {
  const server = app.listen(process.env.PORT, () => {
    logger.info(`Server started on port: ${process.env.PORT}`);
  });



  setTimeout(async () => {
    ConsumerReceivedMessage

    const [updatedCount] = await Ticket.update({status: "closed", timeLimitReopen: null}, {where: {status: { [Op.notIn]: ["open", "pending", "closed"] }}});

    console.log(`${updatedCount} registros foram alterados.`);

  }, 1000);
  cronJobs();
  initIO(server);
  if(process.env.STARTBAYLEYS != "off"){
    StartAllWhatsAppsSessions();
  }
  gracefulShutdown(server);
  getDbMessageLogExists()

}, (50));
