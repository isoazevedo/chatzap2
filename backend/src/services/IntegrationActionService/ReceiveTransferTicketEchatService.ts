import GetDefaultWhatsApp from "../../helpers/GetDefaultWhatsApp"
import { getWbotBaileys } from "../../libs/baileys/wbot"
import Integration from "../../models/Integration"
import SendWhatsAppMessage from "../BaileysServices/WbotServices/SendWhatsAppMessage"
import { verifyBots } from "../BaileysServices/WbotServices/WbotMessageListener/VerifyBots"
import CreateOrUpdateContactService from "../ContactServices/CreateOrUpdateContactService"
import CreateMessageService, { MessageData } from "../MessageServices/CreateMessageService"
import FindOrCreateTicketService from "../TicketServices/FindOrCreateTicketService"

export const ReceiveTransferTicketEchatService = async ({ticket, integration}) => {


  try {

    const localIntegration = await Integration.findOne({
      where: {
        apiToken: integration?.apiToken
      }
    })
    if (!localIntegration) {
      return {
        status: "error",
        message: "Integration not found"
      }
    }

    const contact = await CreateOrUpdateContactService({
      number: ticket.contact.number,
      name: ticket.contact.name,
      isGroup: false,
      pushName: ticket.contact.name,
      lidOrJid: ticket.contact.number
    })
    const whatsapp = await GetDefaultWhatsApp()

    const key = {
      id: `api-tricketId-${ticket.id}`,
      fromMe: true
    }

    const newTicket = await FindOrCreateTicketService({
      contact,
      whatsappId: whatsapp.id,
      channel: "baileys",
      key
    })

    const messages = ticket?.messages

    if (messages?.length > 0) {
      for (const message of messages) {
        console.log("message>>>", JSON.stringify(message, null, 2))

        const messageData: MessageData = {
          ticketId: newTicket.id,
          body: message.body,
          mediaType: message.mediaType,
          fromMe: message.fromMe,
          id: message.id,
        }

        await CreateMessageService({ messageData })
      }
    }

    let msg = await SendWhatsAppMessage({
      ticket: newTicket,
      body: localIntegration?.message || "Recebemos a transferência"
    })

    const wbot = getWbotBaileys(whatsapp.id)

    msg.key.fromMe = false
    msg.message.extendedTextMessage.text = "#"
    await verifyBots(wbot, msg, newTicket, contact, whatsapp)

    return {
      status: "success",
      message: "Ticket received successfully"
    }
  } catch (error) {
    console.error("Error in ReceiveTransferTicketEchatService:", error)
    return {
      status: "error",
      message: "Failed to receive ticket"
    }
  }
}
