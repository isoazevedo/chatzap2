import { getIO } from "../../libs/socket";
import Ticket from "../../models/Ticket";
import ShowTicketService from "./ShowTicketService";


interface TicketData {
  status?: string;
  userId?: number;
  queueId?: number | null;
  chatbot?: boolean | null;
  queueOptionId?: number;
  openOutOffExpedient?: Date;
  pendingOutOffExpedient?: Date;
  arrivedInQueue?: Date;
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

const UpdateTicketSingleService = async ({
  ticketData,
  ticketId,
}: Request): Promise<Ticket> => {
  let { status,
    userId,
    openOutOffExpedient,
    pendingOutOffExpedient,
    arrivedInQueue,
    queueId,
    queueOptionId,
    chatbot,
    apiTokenId, // New field
    timeLimitReopen // New field
  } = ticketData;
  let ticket = await ShowTicketService(ticketId);
  arrivedInQueue = arrivedInQueue || null
  const io = getIO();
  const oldStatus = ticket?.status;



ticket = await ticket.update({
  status, queueId, userId, chatbot, queueOptionId, openOutOffExpedient,
  pendingOutOffExpedient, apiTokenId, timeLimitReopen // Updated
});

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

  ticket = await ShowTicketService(ticketId);

  

 
  return ticket;
};

export default UpdateTicketSingleService;