import { WASocket, proto, MessageUpsertType } from "@whiskeysockets/baileys";
import { Store } from "../../../../libs/baileys/store";
import Ticket from "../../../../models/Ticket";
import Contact from "../../../../models/Contact";
import Whatsapp from "../../../../models/Whatsapp";
import ShowBotsService from "../../../WhatsappService/ShowBotsService";
import { getBodyMessage, getContactMessage, verifyMessageBaileys } from "../wbotMessageListener";
import GetCommandService from "../../../ContactServices/GetCommandService";
import UpdateCountBotErrorsService from "../../../ContactServices/UpdateCountBotErrorsService";
import UpdateCommandService from "../../../ContactServices/UpdateCommandService";
import UpdateTicketService from "../../../TicketServices/UpdateTicketService";
import { verifyExpedient } from "../../../ExpedientServices/VerifyExpedientService";
import User from "../../../../models/User";
import { Op } from "sequelize";
import { ConstructMenu } from "../../../BotServices/MenuBots";
import { debounce } from "../../../../helpers/Debounce";
import ShowMenu from "../../../../helpers/ShowMenu";
import AppError from "../../../../errors/AppError";
import SendWhatsAppMessage from "../SendWhatsAppMessage";
import ShowUserService from "../../../UserServices/ShowUserService";
import UsersBotList from "../../../../models/UsersBotList";
import GetSenderFromContact from "../../../../helpers/GetSenderFromContact";
type Session = WASocket & {
    id?: number;
    store?: Store;
};

interface ImessageUpsert {
    messages: proto.IWebMessageInfo[];
    type: MessageUpsertType;
}





const verifyCommand = async (msgContact: any, command: string) => {
    const isGroup = msgContact.key?.remoteJid.includes("g.us")!;
    //const isGroup = msgContact.id.includes("g.us")!;
    const contactData = {
        number: msgContact.id,
        isGroup: isGroup,
        commandBot: command
    };
    //console.log("contactData2::",contactData)
    const contact = UpdateCommandService(contactData);

    return contact;
};

const sendMessageBot = async ({ ticket, choosenBot, body }) => {
    const sentMessage = await SendWhatsAppMessage({ ticket, body })

};


export const verifyBots = async (
    wbot: Session,
    msg: any,
    ticket: Ticket,
    contact: Contact,
    whatsapp: Whatsapp
) => {

    const bots = await ShowBotsService();
    const { greetingMessage } = whatsapp;



    if (bots.length === 0) {
        return;
    }

    const commandContact = await getContactMessage(msg, wbot);
    const lastCommand = await GetCommandService(contact.number); // essa linha não atualiza o comando, apenas busca o comando salvo no contato

    const sender = GetSenderFromContact({ contact, isGroup: contact.isGroup });
    if (getBodyMessage(msg) === '#') {
        await UpdateCountBotErrorsService({ ticket: ticket, clearErrors: true })
        await verifyCommand(commandContact, "");
        let context = {}
        if (contact?.msgExpiration > 0) {
            context = {
                ephemeralExpiration: contact?.msgExpiration
            }
        }
        if (lastCommand?.commandBot.length >= 1)
            await wbot.sendMessage(
                sender,
                {
                    text: `*0* - Para ver as opções novamente`
                }, {
                ...context
            }
            );
    }
    const selectedOption = lastCommand?.commandBot ? lastCommand?.commandBot + '.' + getBodyMessage(msg) : getBodyMessage(msg);

    const choosenBot = bots.find(bot => bot.commandBot === selectedOption);


    if (choosenBot && ticket.chatbot) {
        let body = '';
        switch (choosenBot.commandType) {
            case 1: // INFORMATIVO
                body = `\u200e${choosenBot.showMessage.replace("{{name}}", contact.name)}`;
                await verifyCommand(commandContact, "");
                await sendMessageBot({body, choosenBot, ticket})
                break;
            case 2: // MENU
                body = `\u200e${choosenBot.showMessage.replace("{{name}}", contact.name)}\u200e\n${ShowMenu(selectedOption, bots)}`;
                await verifyCommand(commandContact, choosenBot.commandBot);
                await sendMessageBot({body, choosenBot, ticket})
                break;
            case 3: // SETOR
                body = `\u200e${choosenBot.showMessage.replace("{{name}}", contact.name)}`;
                await verifyCommand(commandContact, "");
                const isExp2 = await verifyExpedient({ ticket, ticketData: { userId: choosenBot?.userId, queueId: choosenBot?.queueId, status:"pending" } });
                if (!isExp2) return;
                await sendMessageBot({body, choosenBot, ticket})
                await UpdateTicketService({ticketData: {chatbot:false, queueId: choosenBot.queueId, arrivedInQueue: new Date(), reason:"any",status:ticket.status },ticketId: ticket.id});
                break;
            case 4: // ATENDENTE
                body = `\u200e${choosenBot.showMessage.replace("{{name}}", contact.name)}`;
                await verifyCommand(commandContact, "");
                const isExp = await verifyExpedient({ ticket, ticketData: { userId: choosenBot?.userId, queueId: choosenBot?.queueId, status:"pending" } });
                if (!isExp) return;
                await sendMessageBot({body, choosenBot, ticket})
                const {userStatus} = await ShowUserService(choosenBot.userId)
                const status = userStatus === "online" ? "open": "pending"
                //const userIdOnline = userStatus === "online" ? choosenBot.userId: null

                await UpdateTicketService({
                    ticketData: { chatbot:false, userId:choosenBot.userId, queueId: choosenBot.queueId, reason:"any", status},
                    ticketId: ticket.id
                });

                break;
            case 5: // Finalizar Ticket
                body = `\u200e${choosenBot.showMessage.replace("{{name}}", contact.name)}`;;
                await verifyCommand(commandContact, "");
                await SendWhatsAppMessage({ ticket, body })
              //console.log("Enviando Mensagem")
                //await new Promise(r => setTimeout(r, 3500));
                setTimeout(async() => {
                  //console.log("Encerrando o ticket Mensagem")
                    await ticket.contact.update({ commandBot: "",countErrorsBot: -1})
                    await UpdateTicketService({
                        ticketData: {chatbot:false, status: "closed" , reason:"chatbotClosed" },
                        ticketId: ticket.id
                    });
                    
                }, 1900);

                break;
            case 6: // Sortear atendente
                body = `\u200e${choosenBot.showMessage.replace("{{name}}", contact.name)}`;;
                await verifyCommand(commandContact, "");
                
                const candidateUsers = choosenBot.users
                if (!candidateUsers.length) {
                    throw new AppError("Não existem usuários na configuração de sorteio de Usuários do chatbot")
                }
                const candidatesOnline = candidateUsers.filter(user => user.userStatus === "online")
                let userWithTickets = [];
                let hoje = new Date();
                hoje.setHours(0, 0, 0, 0);
                const isExpedient = await verifyExpedient({ ticket, ticketData: {  userId: choosenBot?.userId, queueId: choosenBot?.queueId } })
                if (!isExpedient) return
                await sendMessageBot({body, choosenBot, ticket})
                for (const candidateOnline of candidatesOnline) {
                    const users = await User.findAll({
                        where: {
                            id: candidateOnline.id,
                        },
                        attributes: ["id", "name"],
                        include: [{
                            model: Ticket,
                            as: "tickets",
                            where: {
                                status: { [Op.or]: ["open", "pending"] },
                                updatedAt: {
                                    [Op.gte]: hoje,
                                    [Op.lt]: new Date(hoje.getTime() + 86400000)
                                },

                            },
                            attributes: ["status", "id", "updatedAt"],
                            required: false
                        }, {model: UsersBotList, as: "usersBotList", where: {botId: choosenBot.id}}]
                    });


                    for (const user of users) {
                        if (user?.usersBotList[0]?.limiteTickets > 0 && user?.usersBotList[0]?.limiteTickets > user?.tickets?.length) {
                            userWithTickets.push(user)
                        }
                    }
                }


                userWithTickets.sort((a, b) => {
                    // Obter o comprimento dos arrays de tickets de cada usuário
                    const ticketsLengthA = a.tickets ? a.tickets.length : 0;
                    const ticketsLengthB = b.tickets ? b.tickets.length : 0;

                    // Comparar o comprimento dos tickets
                    // Se A tiver mais tickets, colocar A antes de B
                    // Se B tiver mais tickets, colocar B antes de A
                    // Se ambos tiverem o mesmo número de tickets, manter a ordem original
                    return ticketsLengthA - ticketsLengthB;
                });
                let userId = userWithTickets[0]?.id || null

                setTimeout(async () => {
                    await UpdateTicketService({
                        ticketData: {chatbot:false, userId, status: userId ? "open" : "pending", queueId: choosenBot.queueId, reason:"any" },
                        ticketId: ticket.id
                    });
                }, 500);
                break;
            }
    }
    else {
        //console.log("Errou")
        const { countErrorsBot } = await UpdateCountBotErrorsService({ ticket: ticket, clearErrors: false })
        //console.log(ticket.whatsapp?.countErrorsBot)
        console.log("countErrorsBot>>>", countErrorsBot)
        const maxErrorsBot = ticket.whatsapp?.countErrorsBot

        if (countErrorsBot >= maxErrorsBot) {  // envia mensagem informando que digitou errado multiplas vezes
            const text = ticket.whatsapp?.messageOnErrorsBot

            if (text && countErrorsBot === maxErrorsBot) {
                let context = {}
                if (contact?.msgExpiration > 0) {
                    context = {
                        ephemeralExpiration: contact?.msgExpiration
                    }
                }
                await wbot.sendMessage(
                    sender,
                    {
                        text
                    }, {
                    ...context
                }
                );

            }

            return
        }



        if (lastCommand?.commandBot) { // já está em atendimento, NÃO mostrar o menu novamente!
            return;
        }

        // envia Saudação inicial

        let options = await ConstructMenu();
        const body = `\u200e${greetingMessage}\n\n${options}`;
        let context = {}
        if (contact?.msgExpiration > 0) {
            context = {
                ephemeralExpiration: contact?.msgExpiration
            }
        }
        const debouncedSentMessage = debounce(
            async () => {
                const sentMessage = await wbot.sendMessage(
                    sender,
                    {
                        text: body
                    }, {
                    ...context
                }
                );
                verifyMessageBaileys(sentMessage, ticket, contact);
                await ticket.update({chatbot:true})
            },
            3000,
            ticket.id
        );

        debouncedSentMessage();
    }
};
