import { getIO } from "../libs/socket";
import Message from "../models/Message";
import Ticket from "../models/Ticket";
import { logger } from "../utils/logger";
import { SendAckBYticketId } from "../services/BaileysServices/WbotServices/SendAck";
import * as Sentry from "@sentry/node";


const SetTicketMessagesAsRead = async (ticket: Ticket): Promise<void> => {
  await ticket.update({ unreadMessages: 0 });
  await Message.update(
    { read: true },
    {
      where: {
        ticketId: ticket.id,
        read: false
      }
    }
  );
  try {
    SendAckBYticketId({ ticketId: ticket.id })
  } catch (error) {
    Sentry.captureException(error);
    logger.error("Algo deu errado ao enviar Ack das mensagens")
  }


  logger.debug(`Ticket ${ticket.id} messages read`);



  const io = getIO();
  io.to(ticket.status).to("notification").emit("ticket", {
    action: "updateUnread",
    ticketId: ticket.id
  });
};

export default SetTicketMessagesAsRead;
