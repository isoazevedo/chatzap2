import Ticket from "../../models/Ticket";
import axios from "axios";
import UpdateTicketService from "../TicketServices/UpdateTicketService";



const example = {
    "webhookExpiration": "2024-09-12T01:10:54.000Z",
    "id": 2063,
    "status": "apiOpen",
    "unreadMessages": 0,
    "lastMessage": "1",
    "isGroup": false,
    "openOutOffExpedient": null,
    "pendingOutOffExpedient": null,
    "source": 3,
    "createdAt": "2024-09-12T00:45:54.000Z",
    "updatedAt": "2024-09-12T00:50:00.926Z",
    "userId": null,
    "contactId": 47,
    "whatsappId": 3,
    "queueId": 22,
    "apiTokenId": "2c1fd359-6638-4644-8b0d-4fbdf69bbc75",
    "timeLimitReopen": null,
    "channel": "baileys",
    "chatbot": false,
    "queueOptionId": null,
    "uuid": "ab1ae9c2-9e27-4d0e-95fd-ae62ddf83189",
    "firstHumanInteraction": null,
    "arrivedInQueue": null,
    "contact": {
      "id": 47,
      "name": "altemir",
      "number": "554784080056",
      "email": "",
      "profilePicUrl": "https://pps.whatsapp.net/v/t61.24694-24/414480590_862439289088753_6068130803745434474_n.jpg?stp=dst-jpg_s96x96&ccb=11-4&oh=01_Q5AaIA1a_vfXv40wZBXxEOgPo4mpEhb2gH0SheciXPSUeGKi&oe=66EF57D7&_nc_sid=5e03e0&_nc_cat=100",
      "countErrorsBot": -1,
      "fixedQueueId": null,
      "msgExpiration": 604800,
      "extraInfo": [],
      "queue": null
    },
    "user": null,
    "queue": {
      "id": 22,
      "name": "✅ Setor",
      "color": "#d0021b",
      "timeIdlenessGren": 2,
      "timeIdlenessYellow": 4,
      "timeIdlenessOrange": 6,
      "timeOpeningGren": 5,
      "timeOpeningYellow": 10,
      "timeOpeningOrange": 15
    },
    "tags": [],
    "whatsapp": {
      "id": 3,
      "name": "EAS Systems",
      "lib": "baileys",
      "countErrorsBot": 3,
      "messageOnErrorsBot": "Você errou muito digite # para ver as opções novamente",
      "webhookUrl": "",
      "webhookLimitMinutes": 25,
      "webhookLimitHours": 0,
      "countMaxMsgReturnWebhook": 3
    },
    "messages": [
      {
        "fromMe": true,
        "id": "3EB04549C8538581698807",
        "createdAt": "2024-09-12T00:45:56.061Z",
        "updatedAt": "2024-09-12T00:49:15.360Z",
        "body": "*📩 Envio automático:*\nSou o texto enviado atravez da API"
      }
    ],
    "apiToken": {
      "id": "2c1fd359-6638-4644-8b0d-4fbdf69bbc75",
      "name": "TESTEAPI",
      "signature": "📩 Envio automático:",
      "typeToken": "sendMessage",
      "webhookUrl": "https://webhook.site/#!/view/96187c8a-1e21-4dcc-baab-0f2aace9cc71",
      "webhookToken": "",
      "configToken": "778974123569656965321478977",
      "timeOutTicketReOpen": 1800000,
      "ticketSetStatus": "closed",
      "queueId": 22,
      "userId": null,
      "whatsappId": 3,
      "createdAt": "2024-09-04T22:19:01.000Z",
      "updatedAt": "2024-09-12T00:37:31.000Z"
    }
  }

export const responseApiService = async ({ ticket, body }: { ticket: Ticket, body: string }) => {

    console.log("responseApiService ticket >>>", JSON.stringify(ticket, null, 2))


    if (!ticket?.apiToken?.webhookUrl) {
        console.log("!ticket?.apiToken?.webhookUrl")
        if (ticket?.userId) {
            console.log("ticket?.userId")
            ticket = await ticket.update({
                status: "open",
            })
        } else
            if (ticket?.queueId) {
                console.log("ticket?.queueId")
                ticket = await ticket.update({
                    status: "pending",
                })
            }

    } else {
        console.log("ticket?.apiToken?.webhookUrl")
        let axiosConfig = {}
        if (ticket?.apiToken?.webhookToken) {
            console.log("ticket?.apiToken?.webhookToken")
            axiosConfig = {
                //headers: { 'Authorization': `Bearer ${"12"}` }
                headers: { 'Authorization': `Bearer ${ticket?.apiToken?.webhookToken}` }
            }
        }
        try {
            console.log("try")
            const { data } = await axios.post(ticket?.apiToken?.webhookUrl,
                {
                    contact: {
                        name: ticket.contact.name,
                        number: ticket.contact.number
                    },
                    message: {
                        body: body,
                    },
                    ticket: {
                        id: ticket.uuid,
                        url: `${process.env.FRONTEND_URL}/tickets/${ticket.uuid}`,
                        status: ticket.status
                    }
                }, { ...axiosConfig }
            )
            console.log("responseApiService data >>>", JSON.stringify(data, null, 2))

            if (data?.ticket?.status === "closed") {
                ticket = await ticket.update({
                    status: "closed",
                })
            }
            else {

                if (ticket?.userId) {
                    
                    console.log("responseApiService ticket?.user >>>", JSON.stringify(ticket?.user, null, 2))
                    await UpdateTicketService({ticketData:{status:"open", reason:"apiResponse"},ticketId:ticket.id})

                } else
                    if (ticket?.queueId) {
                        await UpdateTicketService({ticketData:{status:"pending", reason:"apiResponse"},ticketId:ticket.id})
                    }

            }

        } catch (error) {
            console.log("responseApiService error >>>", JSON.stringify(error, null, 2))
            if (ticket?.userId) {
                    
                console.log("responseApiService ticket?.user >>>", JSON.stringify(ticket?.user, null, 2))
                await UpdateTicketService({ticketData:{status:"open", reason:"apiResponse"},ticketId:ticket.id})

            } else
                if (ticket?.queueId) {
                    
                    console.log("responseApiService ticket?.queueId")
                    await UpdateTicketService({ticketData:{status:"pending", reason:"apiResponse"},ticketId:ticket.id})
                }

        }


    }


    console.log("responseApiService ticket >>>", JSON.stringify(ticket, null, 2))
    return ticket
}