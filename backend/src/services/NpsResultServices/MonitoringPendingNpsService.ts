import { Op } from "sequelize";
import NpsResult from "../../models/NpsResult";
import { add } from "date-fns";
import Ticket from "../../models/Ticket";
import { logger } from "../../utils/logger";
import AppError from "../../errors/AppError";
import Whatsapp from "../../models/Whatsapp";
import SendWhatsAppMessage from "../BaileysServices/WbotServices/SendWhatsAppMessage";
import * as Sentry from "@sentry/node";

export const MonitoringPendingNps = async () => {
  //console.log(" MonitoringPendingNps 13 >>>")
  const pendingsNps = await NpsResult.findAll({
    where: {
      [Op.or]: [
        { status: "authorized" },
        { status: "created" },
        { status: "receivedPoints" }
      ],
      updatedAt: { [Op.lt]: +add(new Date(), { minutes: -1 }) }
    },
    include: ['npsSurvey',
      {
        model: Ticket, as: "ticketNpsTemp",
        include: ["contact", {
          model: Whatsapp,
          as: "whatsapp",
          attributes: ["farewellMessage"]
        },]
      }]

  })

  for await (const pendingNps of pendingsNps) {
    const ticket = pendingNps.ticketNpsTemp;
    const timeLimit = pendingNps.npsSurvey.timeEndOfNotResponse;

    if (pendingNps.updatedAt.getTime() < +add(new Date(), { minutes: -timeLimit })) {
      logger.info("Encerrando NPS por Tempo Esgotado 32");

      if (pendingNps.npsSurvey.msgUnreportedClosed) {
        await sendWhatsAppMessages(ticket, pendingNps.npsSurvey.msgUnreportedClosed);
      }

      setTimeout(async () => {
        await updatePendingNpsStatus(pendingNps);
        await handleTicketDestruction(ticket);
      }, 3500);
    }
  }
}

// Função para enviar mensagens do WhatsApp
const sendWhatsAppMessages = async (ticket, message) => {
  const body = `${message}\n\n`;
  try {
    if (ticket?.whatsapp) {
      await SendWhatsAppMessage({ ticket, body });
      const farewellMessage = ticket.whatsapp.farewellMessage;
      if (farewellMessage) {
        await SendWhatsAppMessage({ ticket, body: farewellMessage });
      }
    }
  } catch (error) {
    logger.error("falha ao enviar mensagem de encerramento do ticket após NPS");
    Sentry.captureException(error);
  }
}

// Função para atualizar o status do pendingNps
const updatePendingNpsStatus = async (pendingNps) => {
  try {
    await pendingNps.update({ status: "notResponded" });
    logger.info("status do pendingNps alterado para notResponded ");
  } catch (error) {
    logger.error("falha pendingNps ao alterar para notResponded");
    Sentry.captureException(error);
    throw new AppError("falha pendingNps ao alterar para notResponded");
  }
}

// Função para lidar com a destruição do ticket
const handleTicketDestruction = async (ticket) => {
  try {
    console.log("ticket.id>>>", ticket.id);
    await ticket.contact.update({ countErrorsBot: -2, commandBot: "" });
    logger.info("contact do nps atualizado com sucesso");
  } catch (error) {
    logger.error("falha ao atualizar o contact do nps");
    Sentry.captureException(error);
  }

  try {
    await ticket.destroy();
    logger.info("ticket nps destruído com sucesso");
  } catch (error) {
    logger.error("falha ao destruir o ticket nps");
    throw new AppError("falha ao destruir o ticket nps");
  }
}

