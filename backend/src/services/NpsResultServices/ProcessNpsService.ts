import ShowNpsService from "../NpsSurveyServices/ShowNpsService"
import formatBody from "../../helpers/Mustache";
import { getWbotBaileys } from "../../libs/baileys/wbot";
import NpsResult from "../../models/NpsResult";
import { Op } from "sequelize";
import ShowWhatsAppService from "../WhatsappService/ShowWhatsAppService";
import GetSenderFromContact from "../../helpers/GetSenderFromContact";


export const verifyNps = async ({ ticket, whatsappId, bodyMessage, fromMe }) => {
    const { npsSurvey, npsOptions, npsOptionsMessage } = await ShowNpsService(ticket?.user?.npsSurveyId)
    const sender = GetSenderFromContact({ contact: ticket.contact, isGroup: ticket.isGroup });
    const wbot = getWbotBaileys(whatsappId)
    let context = {}
    if (ticket?.contact?.msgExpiration > 0) {
        context = {
            ephemeralExpiration: ticket?.contact?.msgExpiration
        }
    }

    const npsResult = await NpsResult.findOne({
        where: {
            contactId: ticket.contactId,
            status: { [Op.or]: ["created", "authorized", "receivedPoints"] }
        }
    })
    if (ticket.status === "npsOpen" && !fromMe) {
        if (npsResult.status === "created") {
            if (bodyMessage === "0") {   // se o contato digitar 0 não participa da pesquisa 
                if (npsSurvey?.msgThankNotParticipation) {
                    const body = `${npsSurvey.msgThankNotParticipation}\n`
                    const sender = GetSenderFromContact({ contact: ticket.contact, isGroup: ticket.isGroup });

                    await wbot.sendMessage(   // envia mensagem de agradecimento por não participar
                        sender,
                        {
                            text: formatBody(body, ticket.contact)
                        },
                        {
                            ...context
                        }

                    );
                    //await new Promise(r => setTimeout(r, 500));
                }
                const whatsapp = await ShowWhatsAppService(ticket.whatsappId);
                const { farewellMessage } = whatsapp;
                if (farewellMessage) {
                    let body = formatBody(farewellMessage, ticket.contact);
                    await wbot.sendMessage(  // envia mensagem de finalização de ticket
                        sender,
                        {
                            text: formatBody(body, ticket.contact)
                        },
                        {
                            ...context
                        }

                    );
                }
                setTimeout(async () => {
                    await ticket.destroy()
                    await npsResult.update({
                        status: "notAuthorized"
                    })
                }, 2500);
                return ticket



            }
                            else
                if (bodyMessage === "1") {
                    const body = `${npsSurvey.msgReqPoints}\n${npsOptionsMessage}`
                    await wbot.sendMessage(   // envia mensagem de agradecimento por não participar
                        sender,
                        {
                            text: formatBody(body, ticket.contact)
                        },
                        {
                            ...context
                        }
                    );
                    npsResult.update({
                        status: "authorized"
                    })
                    await new Promise(r => setTimeout(r, 500));
                    console.log("Quero participar")
                }
                else {
                    console.log("Resposta errada")
                    const body = `${npsSurvey.msgReqParticipation}\n\n *0* - Não participar\n *1* - Participar`
                    await wbot.sendMessage(
                        sender,
                        {
                            text: formatBody(body, ticket.contact)
                        },
                        {
                            ...context
                        }
                    );
                }
        } else
            if (npsResult.status === "authorized") {
                console.log("authorized::::::: ", bodyMessage)
                const npsOptionSelected = npsOptions.filter(opt => opt.command === bodyMessage)[0]

                if (npsOptionSelected) {
                    await npsResult.update({
                        command: npsOptionSelected.command,
                        description: npsOptionSelected.description,
                        status: "receivedPoints"
                    })

                    const body = `${npsSurvey.msgReqComments}\n\n *0* - Para concluir sem comentário \n *Digite o seu comentário:*`

                    await wbot.sendMessage(
                        sender,
                        {
                            text: formatBody(body, ticket.contact)
                        },
                        {
                            ...context
                        }

                    );

                } else {
                    const body = `${npsSurvey.msgReqPoints}\n${npsOptionsMessage}`
                    await wbot.sendMessage(   // envia mensagem de agradecimento por não participar
                        sender,
                        {
                            text: formatBody(body, ticket.contact)
                        },
                        {
                            ...context
                        }
                    );
                    npsResult.update({
                        status: "authorized"
                    })
                    await new Promise(r => setTimeout(r, 500));
                }

                            } else
                if (npsResult.status === "receivedPoints") {
                    const body = `${npsSurvey.msgThankParticipation}\n`
                    await wbot.sendMessage(
                        sender,
                        {
                            text: formatBody(body, ticket.contact)
                        },
                        {
                            ...context
                        }
                    );
                    const whatsapp = await ShowWhatsAppService(ticket.whatsappId);
                    const { farewellMessage } = whatsapp;
                    if (farewellMessage) {
                        let body = formatBody(farewellMessage, ticket.contact);
                        await wbot.sendMessage(  // envia mensagem de finalização de ticket
                            sender,
                            {
                                text: formatBody(body, ticket.contact)
                            },
                            {
                                ...context
                            }

                        );
                    }
                    setTimeout(async () => {
                        await ticket.destroy()
                        await npsResult.update({
                            status: "finished",
                            comment: bodyMessage !== "0" ? bodyMessage : null,
                        })
                    }, 2500);
                }
    }
    return ticket

}