import { Op } from "sequelize";
import ApiToken from "../../models/ApiToken";
import Contact from "../../models/Contact";
import Ticket from "../../models/Ticket";
import { logger } from "../../utils/logger";
import ApiShowTicketService from "./ApiShowTicketService";


interface IRequest {
  contact: Contact;
  apiToken: ApiToken;
  unreadMessages?: number;
  channel?: string;
  groupContact?: Contact;
  fixedQueueId?: number;
  status?: string;
  timeLimitReopen?: Date;
}
const ApiCreateTicketService = async ({
  contact,
  apiToken,
  unreadMessages,
  groupContact,
  status,
  timeLimitReopen
}: IRequest): Promise<Ticket> => {

  try {
    let ticket = await Ticket.findOne({
      where: {
        timeLimitReopen: {
          [Op.gte]: new Date(new Date().getTime())
        },
        contactId: groupContact ? groupContact.id : contact.id,
      }
    })
    if (ticket) {
      ticket = await ticket.update({
        status: status,
        timeLimitReopen: null
      })
      ticket = await ApiShowTicketService(ticket.id);
      return ticket
    }

    if (!ticket) {

      ticket = await Ticket.create({
        contactId: contact.id,
        status: status,
        isGroup: !!groupContact,
        unreadMessages,
        whatsappId: apiToken.whatsappId,
        queueId: apiToken.queueId,
        userId: apiToken.userId,
        channel: "baileys",
        source: 3,
        timeLimitReopen,
        apiTokenId: apiToken.id
      });

    }
    ticket = await ApiShowTicketService(ticket.id);

    logger.debug(`Novo ticket criado através da API: \n${JSON.stringify(ticket, null, 2)}`)
    return ticket;


  } catch (error) {
    logger.error(`Erro ao criar ticket através da API `)
  }


};

export default ApiCreateTicketService;
