
import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import Contact from "../../models/Contact";
import Integration from "../../models/Integration";
import Message from "../../models/Message";
import Ticket from "../../models/Ticket";
import axios from "axios";
import SendWhatsAppMessage from "../BaileysServices/WbotServices/SendWhatsAppMessage";
import UpdateTicketService from "../TicketServices/UpdateTicketService";
interface Request {
  integrationId: string,
  ticketId: number
}

const example  = {
  "id": "8a2781e1-f882-4edd-b81f-fe72d2b7e7d8",
  "name": "cmulher",
  "apiUrl": "http://localhost:8006",
  "apiToken": "aa9b98f7-34c1-4d39-84aa-a334b3a7e8f2",
  "integrationType": "sendTransferTicketEchat",
  "createdAt": "2024-08-20T21:03:00.000Z",
  "updatedAt": "2024-08-20T21:54:07.000Z"
}

const ticketExample = {
  "webhookExpiration": null,
  "id": 508,
  "status": "open",
  "unreadMessages": 0,
  "lastMessage": "*altemir:*\nteste",
  "isGroup": false,
  "openOutOffExpedient": null,
  "pendingOutOffExpedient": null,
  "source": 1,
  "createdAt": "2024-08-20T18:31:42.000Z",
  "updatedAt": "2024-08-21T00:18:20.000Z",
  "userId": 2,
  "contactId": 49,
  "whatsappId": 1,
  "queueId": 1,
  "apiTokenId": null,
  "timeLimitReopen": null,
  "channel": "baileys",
  "chatbot": false,
  "queueOptionId": null,
  "uuid": "750508ad-f07c-41a6-82a2-cb4ac9fce35f",
  "firstHumanInteraction": "2024-08-21T00:18:19.000Z",
  "arrivedInQueue": null,
  "contact": {
    "name": "João da Silva",
    "number": "554784080056"
  },
  "messages": [
    {
      "mediaUrl": null,
      "mediaPath": null,
      "id": "3EB032B13838EA16E73451",
      "timestamp": null,
      "ack": 3,
      "read": true,
      "remoteJid": "554784080056@s.whatsapp.net",
      "dataJson": "{\"key\":{\"remoteJid\":\"554784080056@s.whatsapp.net\",\"fromMe\":true,\"id\":\"3EB032B13838EA16E73451\"},\"message\":{\"extendedTextMessage\":{\"text\":\"*altemir:*\\nteste\",\"contextInfo\":{\"expiration\":604800}}},\"messageTimestamp\":\"1724199499\",\"status\":\"PENDING\"}",
      "fromMe": true,
      "body": "*altemir:*\nteste",
      "mediaType": "extendedTextMessage",
      "isDeleted": false,
      "createdAt": "2024-08-21T00:18:20.201Z",
      "updatedAt": "2024-08-21T00:18:21.870Z",
      "quotedMsgId": null,
      "ticketId": 508,
      "contactId": null
    }
  ]
}




export let IntegrationActionsExecuteService = async ({
  integrationId,
  ticketId
}: Request): Promise<Integration> => {

  const integration = await Integration.findByPk(integrationId)

  if(!integration) {
    throw new AppError("Integration not found")
  }

  if(integration?.integrationType === "sendTransferTicketEchat") {

    const ticket = await Ticket.findByPk(ticketId,{
      attributes: ["id", "uuid" , "source"],
      include: [
          {
            model: Message,
            as: "messages",
            attributes: ["id", "body", "mediaType", "fromMe", "ack"],
            order: [["createdAt", "DESC"]],
            limit: 2,
            where: {
              mediaUrl: {
                [Op.eq]: null
              }
            }
          },
          {
            model:Contact,
            as: "contact",
            attributes: ["name", "number"]
          }
    ]})


    try {
      let msg = await SendWhatsAppMessage({
        ticket: ticket,
        body: integration?.message || "Transferência Enviada"
      })
      await new Promise(resolve => setTimeout(resolve, 3000));
    const {status, data} = await axios.post(`${integration.apiUrl}/integration-actions/receive-transfer-ticket-echat`, {
        ticket,
        integration
      })


      await UpdateTicketService({
        ticketId: ticket.id,
        ticketData: {
          status: "closed",
          reason: "sendTransferTicketEchat"
        }
      })

      
    } catch (error) {
      console.log("error >>", JSON.stringify(error, null, 2))
    }
    console.log("ticket >>", JSON.stringify(ticket, null, 2))



  }



  return integration;
};




