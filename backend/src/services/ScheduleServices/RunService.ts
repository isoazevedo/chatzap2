import Schedule from "../../models/Schedule";
import { Op } from "sequelize";
import Contact from "../../models/Contact";
import { logger } from "../../utils/logger";
import User from "../../models/User";
import {add} from "date-fns"
import CreateTicketIgnoreOpenService from "../TicketServices/CreateTicketIgnoreOpenService";
import SendWhatsAppMessage from "../BaileysServices/WbotServices/SendWhatsAppMessage";
import UpdateTicketService from "../TicketServices/UpdateTicketService";


export const RunService = async (): Promise<void> => {
    const dateMore = +add(new Date(), {seconds: 60})
    try {
        const { count, rows: schedules } = await Schedule.findAndCountAll({
          where: {
            status: "PENDENTE",
            //sentAt: null,
            sendAt: {
              [Op.lt]: dateMore
            }
          },
          include: [{ model: Contact, as: "contact", attributes: ["name","number"] },{model: User, as: 'user', attributes: ["name"]}]
        });
        
        if (count > 0) {
          schedules.map(async (schedule, index) => {
            await schedule.update({
              status: "AGENDADA"
            });
          //console.log("sendAt ",schedule.sendAt.getTime())
          //console.log("Atual ", new Date().getTime())
            let sendAt = schedule.sendAt.getTime()
            let dateTime = new Date().getTime()
            let resto = sendAt - dateTime
            resto > 0 ? 0 : resto
            setTimeout(async() => {

              const ticket = await CreateTicketIgnoreOpenService({contactId:schedule.contactId,userId:schedule.userId,queueId:schedule.queueId,status:"open", source:1})
              await SendWhatsAppMessage({ ticket, body:schedule.body });

              setTimeout(async() => {
                const ticketData = {status: schedule.ticketStatus , reason:"schedule"}
                await UpdateTicketService({ticketData, ticketId:ticket.id})
                await schedule.update({status:"ENVIADA"})
              }, 2000);


                //MessageService({schedule})
              },  (2000*(index+1))+resto )
            logger.info(`Disparo agendado para: ${schedule.contact.name}`);
          });
        }
      } catch (e: any) {
        logger.error("SendScheduledMessage -> Verify: error", e.message);
        throw e;
      }
    


  };