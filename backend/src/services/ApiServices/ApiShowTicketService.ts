import Ticket from "../../models/Ticket";
import AppError from "../../errors/AppError";
import Contact from "../../models/Contact";
import Whatsapp from "../../models/Whatsapp";
import Message from "../../models/Message";
import ApiToken from "../../models/ApiToken";

const ApiShowTicketService = async (id: string | number): Promise<Ticket> => {
  const ticket = await Ticket.findByPk(id, {
    include: [
      {
        model: Contact,
        as: "contact",
        attributes: ["id", "name", "number", "email","msgExpiration"],
      },
      {
        model: Message,
        as: "messages",
        attributes: { exclude: ["dataJson", "remoteJid", "timestamp", "ack", "read", "isDeleted", "quotedMsgId", "ticketId", "contactId"] },
      },
      {
        model: Whatsapp,
        as: "whatsapp",
        attributes: ["id", "name", "webhookUrl"]
      },
      {
        model: ApiToken,
        as: "apiToken",
        attributes: ["id", "timeOutTicketReOpen", "webhookUrl", "webhookToken"]
      }
    ]
  });

  if (!ticket) {
    throw new AppError("ERR_NO_TICKET_FOUND", 404);
  }

  return ticket;
};

export default ApiShowTicketService;
