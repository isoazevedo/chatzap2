import { Op } from "sequelize";
import Contact from "../../models/Contact";
import Ticket from "../../models/Ticket";
import ShowTicketService from "./ShowTicketService";
import { logger } from "../../utils/logger";
import * as Sentry from "@sentry/node";

interface IRequest {
  contact: Contact;
  whatsappId?: number;
  unreadMessages?: number;
  channel?: string;
  groupContact?: Contact;
  fixedQueueId?: number;
  apiTokenId?: number; // Adicionado apiTokenId
  timeLimitReopen?: number; // Adicionado timeLimitReopen
  key: any;
}
const FindOrCreateTicketService = async ({
  contact,
  whatsappId,
  unreadMessages,
  channel,
  groupContact,
  apiTokenId, // Adicionado apiTokenId
  timeLimitReopen, // Adicionado timeLimitReopen
  key
}: IRequest): Promise<Ticket> => {


  try {
    const contactId = groupContact ? groupContact.id : contact.id
    //messageLogger(key.id).info(`Entrou na função FindOrCreateTicketService`)
    let ticket: Ticket | null = null
    const fromMe = key.fromMe
    //messageLogger(key.id).info(`fromMe: ${fromMe}`)
    let whereCondition = {}

    if (!fromMe) {

      whereCondition = {
        timeLimitReopen: {
          [Op.gte]: new Date(new Date().getTime())
        },
        contactId,
        channel
      }
      //messageLogger(key.id).info("Passando pelo primeiro where que é responsavel por achar tickets que esperam reabertura devido ao envio via api")
      //messageLogger(key.id).info(JSON.stringify(whereCondition))
      ticket = await Ticket.findOne({
        where: whereCondition
      });
    }
    if (ticket) {
      //messageLogger(key.id).info("O ticket foi encontrado no primeiro where")

      ticket = await ticket.update({
        status: "apiOpen",
        timeLimitReopen: null

      })

      //messageLogger(key.id).info("O ticket foi atualizado no primeiro where com os seguintes parametros status:'apiOpen' e timeLimitReopen: null ")
      ticket = await ShowTicketService(ticket.id);
      //messageLogger(key.id).info(JSON.stringify(ticket, null, 2))
      return ticket
    }

    if (!ticket) {

      //messageLogger(key.id).info(`Passando pelo segundo where que é responsavel por achar tickets open, pending, npsOpen, apiOpen contactId: ${contactId}, channel: ${channel}`)

      ticket = await Ticket.findOne({
        where: {
          status: {
            [Op.or]: ["open", "pending", "npsOpen", "apiOpen"]
          },
          contactId,
          channel
        },
        order: [["status", "DESC"]],
      });

      if (ticket) {
        //messageLogger(key.id).info("O ticket foi encontrado no segundo where")
        await ticket.update({ unreadMessages });
        //messageLogger(key.id).info("O ticket foi atualizado unreadMessages: ", unreadMessages)
      }
    }

    if (!ticket && groupContact) {
      //messageLogger(key.id).info(`Passando pelo terceiro where que é responsavel por achar tickets de grupo com qualquer estatus e reabrir contactId: ${groupContact.id}, channel: ${channel}`)
      ticket = await Ticket.findOne({
        where: {
          contactId, channel
        },
        order: [["updatedAt", "DESC"]]
      });

      if (ticket) {
        //messageLogger(key.id).info("O ticket foi encontrado no terceiro where")
        await ticket.update({
          status: "pending",
          userId: null,
          unreadMessages,
          channel
        });
        //messageLogger(key.id).info("O ticket foi atualizado com status: pending, userId: null, unredMessages, channel")
      }
    }


    if (!ticket) {
      //messageLogger(key.id).info("Passando pela função de criação de tickets se todas as buscas não obtiveram resultados")
      try {
        const createdAt = new Date()
        const isGroup = !!groupContact
        const status = "pending"
        const queueId = contact?.fixedQueueId || null
        //messageLogger(key.id).info(`tentando criar o ticket com os seguintes parametros: createdAt: ${createdAt}, contactId: ${contactId}, status: ${status}, isGroup: ${isGroup}, unreadMessages: ${unreadMessages}, whatsappId: ${whatsappId}, channel: ${channel}, queueId: ${queueId}, apiTokenId: ${apiTokenId}, timeLimitReopen: ${timeLimitReopen}`)

        ticket = await Ticket.create({
          createdAt,
          contactId,
          status,
          isGroup,
          unreadMessages,
          whatsappId,
          channel,
          queueId,
          apiTokenId, // Adicionado apiTokenId
          timeLimitReopen // Adicionado timeLimitReopen
        });
        //messageLogger(key.id).info(`O ticket foi criado com os seguintes parametros: createdAt: new Date(), contactId: ${groupContact ? groupContact.id : contact.id}, status: pending, isGroup: ${!!groupContact}, unreadMessages: ${unreadMessages}, whatsappId: ${whatsappId}, channel: ${channel}, queueId: ${contact.fixedQueueId}, apiTokenId: ${apiTokenId}, timeLimitReopen: ${timeLimitReopen}`)
      } catch (error) {
        //messageLogger(key.id).error(`Erro na função FindOrCreateTicketService: ${error}`)
      }


    }

    if (ticket) {
      ticket = await ShowTicketService(ticket.id);
      //messageLogger(key.id).info("Ticket encontrado ou criado com sucesso")
    } else {
      //messageLogger(key.id).error("Falha ao encontrar ou criar o ticket")
      logger.error("Falha ao encontrar ou criar o ticket")
      Sentry.captureException(new Error("Falha ao encontrar ou criar o ticket"))
    }
    let loggerTicket = ticket
    loggerTicket.messages = []
    //messageLogger(key.id).info(`ticketId: ${ticket.id}`)
    //messageLogger(key.id).info(`ticketUUId: ${ticket.uuid}`)
    //messageLogger(key.id).info(`status: ${ticket.status}`)
    //messageLogger(key.id).info(`contact: ${JSON.stringify(ticket.contact, null, 2)}`)
    //messageLogger(key.id).info(`Saindo da função FindOrCreateTicketService`)


    return ticket;

  } catch (error) {
    //messageLogger(key.id).error(`Erro na função FindOrCreateTicketService: ${error}`)
    logger.error(`Erro na função FindOrCreateTicketService: ${error}`)
  }


};

export default FindOrCreateTicketService;
