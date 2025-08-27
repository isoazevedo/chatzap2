import {  WAMessage } from "@whiskeysockets/baileys";
import AppError from "../../../errors/AppError";
import GetTicketWbot from "./GetTicketWbot";
import Message from "../../../models/Message";
import Ticket from "../../../models/Ticket";
import formatBody from "../../../helpers/Mustache";
import Location from "../../../models/Location";
import GetSenderFromContact from "../../../helpers/GetSenderFromContact";
import { verifyMessageBaileys } from "./wbotMessageListener";

interface Request {
  locationId: number;
  ticket: Ticket;
  quotedMsg?: Message;
}

const SendWhatsLocationMessage = async ({
  locationId,
  ticket,
  quotedMsg,
  
}: Request): Promise<WAMessage> => {
  let options = {};
//console.log("Envio de mensagem pela baileys")
  const wbot = await GetTicketWbot(ticket);
  const sender = GetSenderFromContact({ contact: ticket.contact, isGroup: ticket.isGroup });
  const location = await Location.findByPk(locationId);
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
  if(ticket?.contact?.msgExpiration > 0){
    options = { 
      ...options,
      ephemeralExpiration:ticket?.contact?.msgExpiration
    }
  }

  try {
    const sentMessage = await wbot.sendMessage(
      sender,
      {
        location: {
          degreesLatitude: Number(location.latitude),
          degreesLongitude: Number(location.longitude),
          name: location.name
        }
      },
      {
        ...options
      }
    );
    await ticket.update({ lastMessage: formatBody('Localização enviada', ticket.contact) });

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
    return sentMessage;
  } catch (err) {
    throw new AppError("ERR_SENDING_WAPP_MSG_BAILYES");
  }
};

export default SendWhatsLocationMessage;
