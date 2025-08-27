import { Op } from "sequelize";
import Whatsapp from "../../models/Whatsapp";
import Ticket from "../../models/Ticket";
import Contact from "../../models/Contact";
import { add } from "date-fns";
import SendWhatsAppMessage from "../BaileysServices/WbotServices/SendWhatsAppMessage";
import UpdateTicketService from "../TicketServices/UpdateTicketService";
import { verifyExpedient } from "../ExpedientServices/VerifyExpedientService";

const JobBotService = async (): Promise<Whatsapp[]> => {
    const whatsapps = await Whatsapp.findAll({
        where: {
            actionNoQueue: { [Op.or]: ["sendMessageAndClosed", "transferOnQueue"] }
        },
        include: [
            { 
                model: Ticket, 
                as: "tickets", 
                where: { status: "pending", queueId: null, isGroup: false }, 
                include: [{ model: Contact, as: "contact" }, { model: Whatsapp, as: "whatsapp" }] 
            }
        ]
    });

    for await (const whatsapp of whatsapps) {
        const tickets = whatsapp.tickets;
        const timeNoQueue = whatsapp.timeNoQueue || 10;
        const alvo = add(new Date(), { minutes: -timeNoQueue });

        for await (const ticket of tickets) {
            if (ticket.updatedAt < alvo) {
                const isExp = await verifyExpedient({ ticket, ticketData: { queueId: whatsapp.timeNoQueueQueueId, status: ticket.status } });
                if (!isExp) continue;

                const body = whatsapp?.actionMessageNoQueue;

                if (whatsapp.actionNoQueue === "sendMessageAndClosed" && body) {
                    await SendWhatsAppMessage({ body, ticket });
                    await new Promise(r => setTimeout(r, 3000));
                    await UpdateTicketService({ ticketData: { status: "closed", reason: "jobBotClosedNoMessage" }, ticketId: ticket.id });
                } else if (whatsapp.actionNoQueue === "transferOnQueue" && body && whatsapp?.timeNoQueueQueueId) {
                    await SendWhatsAppMessage({ body, ticket });
                    await new Promise(r => setTimeout(r, 1000));
                    ticket.queueId = whatsapp.timeNoQueueQueueId;
                    await ticket.save();
                    await ticket.reload();
                    await UpdateTicketService({ ticketData: { queueId: whatsapp.timeNoQueueQueueId, reason: "jobBotTransfer", status: ticket.status }, ticketId: ticket.id });
                }
            }
        }
    }
    return whatsapps;
};

export default JobBotService;