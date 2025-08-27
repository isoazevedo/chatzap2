import { WAMessage } from "@whiskeysockets/baileys";
import AppError from "../../../errors/AppError";
import GetTicketWbot from "./GetTicketWbot";
import Message from "../../../models/Message";
import Ticket from "../../../models/Ticket";
import formatBody from "../../../helpers/Mustache";
import Location from "../../../models/Location";
import GetSenderFromContact from "../../../helpers/GetSenderFromContact";
import { verifyMessageBaileys } from "./wbotMessageListener";

interface Request {
  contacts: string[];
  ticket: Ticket;
  quotedMsg?: Message;
}

const SendWhatsContactsMessage = async ({
  contacts,
  ticket,
  quotedMsg,

}: Request): Promise<string> => {
  let options = {};
  const wbot = await GetTicketWbot(ticket);
  const sender = GetSenderFromContact({ contact: ticket.contact, isGroup: ticket.isGroup });

  let vcards = []



  if (contacts.length > 0) {
    contacts.forEach(c => {
      const contact = JSON.parse(JSON.stringify(c))
      const vcard = 'BEGIN:VCARD\n' // metadata of the contact card
        + 'VERSION:3.0\n'
        + 'N:;'+contact.name+';;;\n' // full name
        + 'FN:'+contact.name+'\n' // full name
        + 'TEL;type=CELL;type=VOICE;waid='+contact.number+':'+contact.number+'\n' // WhatsApp ID + phone number
        + 'END:VCARD'


      console.log("vcard >>>>>>", vcard)
      vcards.push({vcard})
    })
  }


  console.log("contacts >>>>>>", contacts)
  if (quotedMsg) {

    const chatMessages = await Message.findOne({
      where: {
        id: quotedMsg.id
      }
    });

    const msgFound = JSON.parse(chatMessages.dataJson);

    options = {
      quoted: {
        key: msgFound.key,
        message: {
          extendedTextMessage: msgFound.message.extendedTextMessage
        }
      }
    };

  }
  if (ticket?.contact?.msgExpiration > 0) {
    options = {
      ...options,
      ephemeralExpiration: ticket?.contact?.msgExpiration
    }
  }

  try {
        const sentMessage = await wbot.sendMessage(
          sender,
          {
            contacts: { 
                contacts: vcards
            }
          },
          {
            ...options
          }
        ); 
    await ticket.update({ lastMessage: formatBody('Contatos enviados', ticket.contact) });
    try {
      const messageToUpdate = await Message.findByPk(sentMessage.key.id, {
        include: [
          "contact",
          {
            model: Message,
            as: "quotedMsg",
            include: ["contact"]
          }
        ]
      });

      if(messageToUpdate){
        await messageToUpdate.update({ ack: 1 });
      }
     await verifyMessageBaileys(sentMessage, ticket, ticket.contact);
    } catch (error) {
      console.log("error", error)
    }
    return "contacts";
  } catch (err) {
    throw new AppError("ERR_SENDING_WAPP_MSG_BAILYES");
  }
};

export default SendWhatsContactsMessage;
