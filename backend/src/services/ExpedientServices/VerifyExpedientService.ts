import { Op } from "sequelize";
import Queue from "../../models/Queue";
import Ticket from "../../models/Ticket";
import WorkingHour from "../../models/WorkingHour";
import { add } from "date-fns";
import NotWorkingHour from "../../models/NotWorkingHour";
import GetTicketWbotBaileys from "../BaileysServices/WbotServices/GetTicketWbot";
import AppError from "../../errors/AppError";
import { verifyMessageBaileys } from "../BaileysServices/WbotServices/wbotMessageListener";
import formatBody from "../../helpers/Mustache";
import UpdateTicketService from "../TicketServices/UpdateTicketService";
import GetSenderFromContact from "../../helpers/GetSenderFromContact";

interface TicketData {
  status?: string;
  userId?: number;
  queueId?: number | null;
  chatbot?: boolean;
  queueOptionId?: number;
}

interface Request {
  ticketData: TicketData;
  ticket: Ticket;
}


export const verifyExpedient = async ({ ticket, ticketData }: Request) => {

  const queue = await Queue.findOne({
    where: {
      id: ticketData.queueId,
    },
    include:["expedient"]
  })
  if (!queue) return true
 // if(ticket.openOutOffExpedient && ticket.pendingOutOffExpedient) return true
  if (queue.expedientId) {
    const dataAtual = new Date();
    const expedientId = queue.expedientId
    const diaDaSemanaAtual = dataAtual.getDay();
    let startDate = new Date("1970-01-04T03:00:00.000Z")
    let dataSemanal = +add(new Date(startDate), {days: diaDaSemanaAtual, hours: dataAtual.getHours(), minutes:dataAtual.getMinutes(), seconds:dataAtual.getSeconds()})
    let working : WorkingHour
    let notWorking : NotWorkingHour
    working = await WorkingHour.findOne({ // verifica se o dia da semana e horario de expediente existe
      where: {
        startHour: { [Op.lte]: dataSemanal },
        endHour: { [Op.gte]: dataSemanal, },
        expedientId
      },
    })
    if(!working){ // se não existir o dia da semana verifica se o dia do ano e horario de expediente existe
      working = await WorkingHour.findOne({
        where: {
          startHour: { [Op.lte]: dataAtual },
          endHour: { [Op.gte]: dataAtual, },
          expedientId
        },
      })
    }
    if(working){

      notWorking = await NotWorkingHour.findOne({
        where: {
          startHour: { [Op.lte]: dataSemanal },
          endHour: { [Op.gte]: dataSemanal, },
          expedientId
        },
      })

      if(!notWorking){ // se não existir o dia da semana verifica se o dia do ano e horario de expediente existe
        notWorking = await NotWorkingHour.findOne({
          where: {
            startHour: { [Op.lte]: dataAtual },
            endHour: { [Op.gte]: dataAtual, },
            expedientId
          },
        })
      }
      if(notWorking){
        working = null
      }

    }
    if(!working){
      let body =  notWorking?.message || queue.expedient.message
      const wbot = await GetTicketWbotBaileys(ticket);
      let context = { }
      if(ticket?.contact?.msgExpiration > 0){
        context = { 
          ephemeralExpiration:ticket?.contact?.msgExpiration
        }
      }
      const sender = GetSenderFromContact({ contact: ticket.contact, isGroup: ticket.isGroup });
      try {
        const sentMessage = await wbot.sendMessage(
          sender,
          {
            text: formatBody(body, ticket.contact)
          },{
            ...context
          }
        );
        await verifyMessageBaileys(sentMessage, ticket, ticket.contact);
        
          //console.log("NOVO TICKET pendingOutOffExpedient ", new Date())
         await UpdateTicketService({
            ticketData: { pendingOutOffExpedient: new Date(), queueId: ticketData.queueId, reason:"verifyExpedient", status:ticket.status },
            ticketId: ticket.id
          });
      } catch (err) {
        throw new AppError("ERR_SENDING_WAPP_MSG");
      }
    }else{
      return true
    }
  }else
  return true
}