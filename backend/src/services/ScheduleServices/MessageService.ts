import SendWhatsAppMessage from "../BaileysServices/WbotServices/SendWhatsAppMessage";
import UpdateTicketService from "../TicketServices/UpdateTicketService";



interface TicketData {
  status?: string;
  userId?: number;
  queueId?: number;
  whatsappId?: number;
  botSetupId?: string;
  reason:string;
}


export const MessageService = async ({
  ticket,
  body
}): Promise<void> => {
  
  body = body
    .replace("{{cliente}}", ticket?.contact?.name)

  if (ticket?.channel === "baileys") {
      await SendWhatsAppMessage({ ticket, body });
      await new Promise(r => setTimeout(r, 2500));
      const ticketData:TicketData={status:"closed", reason:"schedule"}
      await UpdateTicketService({ticketData,ticketId:ticket.id})


  } 
  
};
