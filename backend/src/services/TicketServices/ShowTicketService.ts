import Ticket from "../../models/Ticket";
import AppError from "../../errors/AppError";
import Contact from "../../models/Contact";
import User, { userAttributes } from "../../models/User";
import Queue from "../../models/Queue";
import Tag from "../../models/Tag";
import Whatsapp from "../../models/Whatsapp";
import Message from "../../models/Message";
import ApiToken from "../../models/ApiToken";


const ShowTicketService = async (id: string | number): Promise<Ticket> => {
  let whereCondition = {};

  if (typeof id === 'string') {
    // Verifica se a string pode ser convertida em um número válido
    if (!isNaN(Number(id)) && Number.isInteger(Number(id))) {
      whereCondition = { id: Number(id) };
    } else {
      // Assume que é um UUID se não for um número válido
      whereCondition = { uuid: id };
    }
  } else {
    // Se não for uma string, assume que é um número
    whereCondition = { id };
  }

  const ticket = await Ticket.findOne({
    where: whereCondition,
    include: [
      {
        model: Contact,
        as: "contact",
        attributes: ["id", "name", "number", "email", "profilePicUrl", "countErrorsBot", "fixedQueueId", "msgExpiration", "lid", "lidOrJid"],
        include: ["extraInfo", "queue"]
      },
      {
        model: User,
        as: "user",
        attributes: userAttributes
      },
      {
        model: Queue,
        as: "queue",
        attributes: ["id", "name", "color", "timeIdlenessGren", "timeIdlenessYellow", "timeIdlenessOrange", "timeOpeningGren", "timeOpeningYellow", "timeOpeningOrange",]
      },
      {
        model: Tag,
        as: "tags",
        attributes: ["id", "name", "color"]
      },
      {
        model: Whatsapp,
        as: "whatsapp",
        attributes: ["id", "name", "lib", "countErrorsBot", "messageOnErrorsBot", "webhookUrl", "webhookLimitMinutes", "webhookLimitHours", "countMaxMsgReturnWebhook", "status"]
      },
      {
        model: Message,
        as: "messages",
        attributes: ["fromMe", "id", "createdAt", "updatedAt", "body"],
      },
      {
        model: ApiToken,
        as: "apiToken",
      }
    ]
  });

  if (!ticket) {
    throw new AppError("ERR_NO_TICKET_FOUND", 404);
  }

  return ticket;
};

export default ShowTicketService;
