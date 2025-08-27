import AppError from "../../errors/AppError";
import { logger } from "../../utils/logger";
import ApiShowTicketService from "./ApiShowTicketService"
import axios from "axios";
export const WebhookSender = async ({ticketId, hookType}) => {
  const ticket = await ApiShowTicketService(ticketId)
  try {
    const config = {
      headers: {
        'Content-Type': 'application/json',
      },
    };
 
 const dataTicket = { hookType, ticket}
 const data = await axios.post(`${ticket.whatsapp.webhookUrl}`, JSON.stringify(dataTicket), config)
 
    return `Enviado para webhook com sucesso`
    
  } catch (error) {
    logger.error(`Nao foi possivel localizar o webhook: ${ticket.whatsapp.webhookUrl}`)
    return `Nao foi possivel localizar o webhook: ${ticket.whatsapp.webhookUrl}`
    
  }

    
}