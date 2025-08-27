import ListWhatsAppsService from "./ListWhatsAppsService";
import { StartWhatsAppSession } from "./StartWhatsAppSession";
import { RunService } from "../ScheduleServices/RunService"
import { MonitoringPendingNps } from "../NpsResultServices/MonitoringPendingNpsService";
import JobBotService from "../BotServices/JobBotService";
import * as Sentry from "@sentry/node";
import moment from "moment";
import Ticket from "../../models/Ticket";

export const StartAllWhatsAppsSessions = async (): Promise<void> => {
  const whatsapps = await ListWhatsAppsService();


  Sentry.captureMessage(`Servidor ${process.env.BACKEND_URL} reinicializado ${moment().format("DD-MM-YY_HH-mm-ss")}`);

  await Ticket.destroy({
    where:{
        status:"npsOpen"
    }
})

  if (whatsapps.length > 0) {
    whatsapps.forEach(whatsapp => {
      StartWhatsAppSession(whatsapp);
    });
  }

  setInterval(() => {
    RunService();
    setTimeout(async () => {

      await MonitoringPendingNps()

    }, 1500);
    setTimeout(async () => {
      await JobBotService()

    }, 1500);
  }, 50000);
};
