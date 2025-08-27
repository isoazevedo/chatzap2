import {  WAMessage } from "@whiskeysockets/baileys";
import AppError from "../../../errors/AppError";
import GetTicketWbot from "./GetTicketWbot";
import Message from "../../../models/Message";
import Ticket from "../../../models/Ticket";
import formatBody from "../../../helpers/Mustache";
import { verifyMessageBaileys } from "./wbotMessageListener";
import { Op } from "sequelize";
import GetSenderFromContact from "../../../helpers/GetSenderFromContact";

interface Request {
  body: string;
  ticket: Ticket;
  quotedMsg?: Message;
}

// Função para processar o envio em background
const processMessageInBackground = async ({
  body,
  ticket,
  quotedMsg,
  options,
  sender
}: {
  body: string;
  ticket: Ticket;
  quotedMsg?: Message;
  options: any;
  sender: string;
}) => {
  try {
    const wbot = await GetTicketWbot(ticket);
    
    // Enviar status "composing" por 1 segundo antes de enviar a mensagem
    await wbot.presenceSubscribe(sender);
    await wbot.sendPresenceUpdate('composing', sender);
    
    // Aguardar 1 segundo
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Parar o status "composing"
    await wbot.sendPresenceUpdate('paused', sender);
    
    const sentMessage = await wbot.sendMessage(
      sender,
      {
        text: formatBody(body, ticket.contact)
      },
      {
        ...options
      }
    );
    
    await ticket.update({ lastMessage: formatBody(body, ticket.contact) });

    if(!ticket?.apiTokenId){
      await verifyMessageBaileys(sentMessage, ticket, ticket.contact);
    }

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
    } catch (error) {
      console.log("error", error)
    }

    if (ticket?.whatsapp?.status === "CONNECTED") {
      setTimeout(() => {
        const validate = async () => {
          const messageId = sentMessage.key.id;
          const messageExists = await Message.findOne({ where: { id: messageId, successAt: { [Op.ne]: null } }, include: ["ticket"] })
          if (messageExists) {
            console.log(`Mensagem ${messageId} enviada com sucesso`)
          } else {
            console.log(`Mensagem ${messageId} não encontrada`)
          }
        };
        validate();
      }, 45000);
    }

    return sentMessage;
  } catch (err) {
    console.error("Erro ao processar mensagem em background:", err);
    throw new AppError("ERR_SENDING_WAPP_MSG_BAILYES");
  }
};

const SendWhatsAppMessage = async ({
  body,
  ticket,
  quotedMsg,

}: Request): Promise<WAMessage> => {
  let options = {};
//console.log("Envio de mensagem pela baileys")
  const wbot = await GetTicketWbot(ticket);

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

  const sender = GetSenderFromContact({ contact: ticket.contact, isGroup: ticket.isGroup });
  

  try {
    // Enviar status "composing" por 1 segundo antes de enviar a mensagem (reduzido de 3 para 1 segundo)
    await wbot.presenceSubscribe(sender);
    await wbot.sendPresenceUpdate('composing', sender);
    
    // Aguardar 1 segundo (reduzido de 3 para 1 segundo)
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Parar o status "composing"
    await wbot.sendPresenceUpdate('paused', sender);
    
    const sentMessage = await wbot.sendMessage(
      sender,
      {
        text: formatBody(body, ticket.contact)
      },
      {
        ...options
      }
    );
    await ticket.update({ lastMessage: formatBody(body, ticket.contact) });


    if(!ticket?.apiTokenId){
      await verifyMessageBaileys(sentMessage, ticket, ticket.contact);
    }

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
    } catch (error) {
      console.log("error", error)
    }

    if (ticket?.whatsapp?.status === "CONNECTED") {
      setTimeout(() => {

        const validate = async () => {
          const messageId = sentMessage.key.id;
          const messageExists = await Message.findOne({ where: { id: messageId, successAt: { [Op.ne]: null } }, include: ["ticket"] })
          if (messageExists) {
            console.log(`Mensagem ${messageId} enviada com sucesso`)
            //await messageExists.update({ successAt: new Date() })
          } else {
            console.log(`Mensagem ${messageId} não encontrada`)
          }
        };
        validate();
      }, 45000); //45 segundos
    }

    return sentMessage;
  } catch (err) {
    throw new AppError("ERR_SENDING_WAPP_MSG_BAILYES");
  }
};

// Função para envio assíncrono (retorna imediatamente)
export const SendWhatsAppMessageAsync = async ({
  body,
  ticket,
  quotedMsg,
}: Request): Promise<{ success: boolean; messageId?: string }> => {
  let options = {};
  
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

  const sender = GetSenderFromContact({ contact: ticket.contact, isGroup: ticket.isGroup });

  // Processa em background sem aguardar
  processMessageInBackground({
    body,
    ticket,
    quotedMsg,
    options,
    sender
  }).catch(err => {
    console.error("Erro no processamento assíncrono:", err);
  });

  // Retorna imediatamente
  return { success: true };
};

export default SendWhatsAppMessage;
