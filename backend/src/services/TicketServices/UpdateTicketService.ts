import { getIO } from "../../libs/socket";
import Ticket from "../../models/Ticket";
import ShowTicketService from "./ShowTicketService";
import ShowQueueService from "../QueueService/ShowQueueService";
import ShowUserService from "../UserServices/ShowUserService";
import { logger } from "../../utils/logger";
import ShowWhatsAppService from "../WhatsappService/ShowWhatsAppService";
import formatBody from "../../helpers/Mustache";
import AppError from "../../errors/AppError";
import ShowNpsService from "../NpsSurveyServices/ShowNpsService";
import CreateTicketService from "./CreateTicketService";
import CreateNpsService from "../NpsResultServices/CreateService";
import User from "../../models/User";
import SendWhatsAppMessage from "../BaileysServices/WbotServices/SendWhatsAppMessage";
import { sentry } from "../../libs/sentry";

interface TicketData {
  status?: string;
  userId?: number;
  queueId?: number | null;
  chatbot?: boolean | null;
  queueOptionId?: number;
  openOutOffExpedient?: Date;
  pendingOutOffExpedient?: Date;
  arrivedInQueue?: Date;
  reason: string;
  apiTokenId?: string; // New field
  timeLimitReopen?: Date; // New field
}

interface Request {
  ticketData: TicketData;
  ticketId: string | number;
  currentUserId?: number | string;
}

interface Response {
  ticket: Ticket;
  oldStatus?: string;
  oldUserId?: number | undefined;
}

const UpdateTicketService = async ({
  ticketData,
  ticketId,
  currentUserId
}: Request): Promise<Response> => {
  let { status,
    userId,
    openOutOffExpedient,
    pendingOutOffExpedient,
    arrivedInQueue,
    reason,
    queueId,
    queueOptionId,
    chatbot,
    apiTokenId, // New field
    timeLimitReopen // New field
  } = ticketData;
  let ticket = await ShowTicketService(ticketId);
  arrivedInQueue = arrivedInQueue || null
  const io = getIO();
  let currentUser: User
  currentUserId ? currentUser = await ShowUserService(currentUserId) : null
  const oldStatus = ticket?.status;
  const oldUserId = ticket?.user?.id;
  const oldQueueId = ticket?.queueId;
  if (!ticket?.arrivedInQueue && (arrivedInQueue || (!oldQueueId && queueId))) {
    ticket = await ticket.update({
      arrivedInQueue: new Date()
    })
  }

  let body = ""
  let timeDelay = 50
try {
  switch (reason) {
    case "user-accept":
      let offExpedient = {}
      if (ticket.pendingOutOffExpedient && !ticket.openOutOffExpedient && status === "open") {
        offExpedient = {
          openOutOffExpedient: new Date(),
          createdAt: new Date()
        }
      }
      body = formatBody(`Atendimento iniciado por: *${currentUser?.name}*`, ticket.contact)
      
      if (ticket.isGroup && (currentUser.enableGreeting === 2 || currentUser.enableGreeting === 3)) {
        await SendWhatsAppMessage({ ticket, body })
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
      if (!ticket.isGroup && (currentUser.enableGreeting === 1 || currentUser.enableGreeting === 3)) {
        await SendWhatsAppMessage({ ticket, body })
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
      ticket = await ticket.update({ lastMessage: formatBody(body, ticket.contact), userId, queueId, status, ...offExpedient, apiTokenId, timeLimitReopen }); // Updated
      await ticket.contact.update({ commandBot: "",countErrorsBot: -1})
      break;
      case "user-transfer":
        console.log("entrou no caso de transferência")
        const { name } = await ShowQueueService(queueId);
        body = '*Mensagem Automática*:\nVocê foi transferido(a) para fila \n\n*' + name + '* \n\nAguarde um momento, que já iremos atende-lo(a)!';
        ticket = await ticket.update({userId, queueId, status, apiTokenId, timeLimitReopen }); // Updated

       // aqui await ticket.contact.update({ commandBot: "",countErrorsBot: -1})
        if (ticket.isGroup && (currentUser.enableTransfer === 2 || currentUser.enableTransfer === 3)) {
          ticket = await ticket.update({ lastMessage: formatBody(body, ticket.contact) });
          await SendWhatsAppMessage({ ticket, body })
          await new Promise(resolve => setTimeout(resolve, 1500));
        }
        if (!ticket.isGroup && (currentUser.enableTransfer === 1 || currentUser.enableTransfer === 3)) {
          ticket = await ticket.update({ lastMessage: formatBody(body, ticket.contact) });
          await SendWhatsAppMessage({ ticket, body })
          await new Promise(resolve => setTimeout(resolve, 1500));
        }
        await ticket.contact.update({ commandBot: "",countErrorsBot: -1})
        break;
    case "user-closed":
        if (currentUser?.npsSurveyId && !ticket.isGroup && !ticket?.contact?.fixedQueueId && ticket.source === 2) { // Condition for sending NPS
          ticket = await ticket.update({ status, queueId, userId, chatbot, queueOptionId, apiTokenId, timeLimitReopen }); // Updated
         // aqui await ticket.contact.update({ commandBot: "",countErrorsBot: -1})
          const { npsSurvey } = await ShowNpsService(currentUser?.npsSurveyId)
          io.to(oldStatus).emit("ticket", { action: "delete", ticketId: ticket?.id });
          //await new Promise(r => setTimeout(r, 500));
          timeDelay = 500
          setTimeout(async () => {
            const newTicketNps = await CreateTicketService({
              contactId: ticket.contactId,
              status: "npsOpen",
              userId,
              whatsappId: ticket.whatsappId,
              queueId,
              forceCreate: true,
              source: 3
            })
            const newNps = await CreateNpsService({
              ticketId: ticket?.id,
              userId: userId,
              contactId: newTicketNps.contactId,
              queueId: ticket.queueId,
              status: "created",
              npsSurveyId: npsSurvey?.id,
              ticketNpsTempId: newTicketNps?.id
            })
            const body = `${npsSurvey.msgReqParticipation}\n\n *0* - Não participar\n *1* - Participar`
            await SendWhatsAppMessage({ ticket: newTicketNps, body: formatBody(body, newTicketNps.contact) })
            await new Promise(resolve => setTimeout(resolve, 1500));
            return { ticket, oldStatus, oldUserId };
            
          }, timeDelay);
          
        }
        else

      try {
        if (ticket.isGroup && (currentUser.enableFarewell === 2 || currentUser.enableFarewell === 3)) {
          const { farewellMessage } = await ShowWhatsAppService(ticket.whatsappId);
          if (farewellMessage) {
            let body = formatBody(farewellMessage, ticket.contact);
            await SendWhatsAppMessage({ ticket, body: formatBody(body, ticket.contact) })
            await new Promise(resolve => setTimeout(resolve, 1500));
          }
        }
        if (!ticket.isGroup && (currentUser.enableFarewell === 1 || currentUser.enableFarewell === 3)) {
          const { farewellMessage } = await ShowWhatsAppService(ticket.whatsappId);
          if (farewellMessage) {
            let body = formatBody(farewellMessage, ticket.contact);
            await SendWhatsAppMessage({ ticket, body: formatBody(body, ticket.contact) })
            await new Promise(resolve => setTimeout(resolve, 1500));
          }
        }
        io.to(oldStatus).emit("ticket", {
          action: "delete",
          ticketId: ticket?.id
        });
        timeDelay = 1500

        setTimeout(async() => {
          ticket = await ticket.update({
            status, queueId, userId, chatbot, queueOptionId, openOutOffExpedient,
            pendingOutOffExpedient, apiTokenId, timeLimitReopen // Updated
          });
          await ticket.contact.update({ commandBot: "",countErrorsBot: -1})
          
        }, 1500);

      } catch (err) {
        logger.error("Ticket Encerrado sem whatsapp funcionando");
        new AppError("ERR_SENDING_WAPP_MSG");
      }

      break;
    case "verifyExpedient":
      ticket = await ticket.update({ pendingOutOffExpedient, queueId, status, apiTokenId, timeLimitReopen }); // Updated
     // aqui await ticket.contact.update({ commandBot: "",countErrorsBot: -1})
      break;
    case "jobBotClosedNoMessage":
      ticket = await ticket.update({ status, apiTokenId, timeLimitReopen }); // Updated
      break;

    case "jobBotTransfer":
      ticket = await ticket.update({ queueId, apiTokenId, timeLimitReopen }); // Updated
      break;


    default:
    //console.log("Default >>>>>", status)
      ticket = await ticket.update({
        status, queueId, userId, chatbot, queueOptionId, openOutOffExpedient,
        pendingOutOffExpedient, apiTokenId, timeLimitReopen // Updated
      });
      break;
  }
  
} catch (error) {
  sentry(error)
}


setTimeout(async () => {
  await ticket.reload();
//console.log("status", status)
//console.log("oldStatus", oldStatus)

    io.to(oldStatus).emit("ticket", {
      action: "delete",
      ticketId: ticket?.id
    }); 
/*   if(status === oldStatus){
    await new Promise(r => setTimeout(r, 200));
  } */

//console.log("Default ticket >>>>>", ticket)
  io.to(ticket.status).emit("ticket", {
    action: "update",
    ticket
  });

  
}, timeDelay + 500);
 
  return { ticket };
};

export default UpdateTicketService;