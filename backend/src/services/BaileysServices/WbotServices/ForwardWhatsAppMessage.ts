
import { getWbotBaileys } from '../../../libs/baileys/wbot';
import { WAMessage } from "@whiskeysockets/baileys";
import AppError from "../../../errors/AppError";
import Message from "../../../models/Message";
import Ticket from "../../../models/Ticket";
import Contact from '../../../models/Contact';
import formatBody from "../../../helpers/Mustache";
import { updateTicketByRemoteJid } from '../../../helpers/UpdateTicketByRemoteJid';
import GetSenderFromContact from "../../../helpers/GetSenderFromContact";

interface ForwardContent {
  currentContacts: Contact[];
  message: Message;
  signMessage: boolean;
}

const ForwardWhatsAppMessageBaileys = async (content: ForwardContent): Promise<WAMessage[]> => {
  const { currentContacts, message, signMessage } = content;
  const sentMessages: WAMessage[] = [];

  try {
    // Processar contatos sequencialmente com delay
    for (let i = 0; i < currentContacts.length; i++) {
      const contact = currentContacts[i];
      
      if (contact && contact.id) {
        // Aguardar delay entre mensagens
        if (i > 0) {
          // eslint-disable-next-line no-await-in-loop
          await new Promise(resolve => setTimeout(resolve, 1500));
        }

        let sentMessage: WAMessage;
        
        if (message.mediaType === "conversation" || message.mediaType === 'extendedTextMessage') {
          // eslint-disable-next-line no-await-in-loop
          sentMessage = await sendTextMessage(message, contact, signMessage);
        } else {
          // eslint-disable-next-line no-await-in-loop
          sentMessage = await sendMediaMessage(message, contact, signMessage);
        }
        
        sentMessages.push(sentMessage);
      }
    }

    return sentMessages;
  } catch (error) {
    console.error('Erro ao encaminhar mensagens:', error);
    throw new AppError("ERR_SENDING_WAPP_MSG");
  }
};

const sendMediaMessage = async (message: Message, contact: Contact, signMessage: boolean): Promise<WAMessage> => {
  try {
    const messageToSend = await Message.findByPk(message.id, {
      include: [
        {
          model: Ticket,
          as: "ticket",
        }
      ]
    });

    if (!messageToSend?.ticket) {
      throw new AppError("ERR_TICKET_NOT_FOUND");
    }

    const contactToSend = await Contact.findByPk(contact.id);
    if (!contactToSend) {
      throw new AppError("ERR_CONTACT_NOT_FOUND");
    }

    const wbot = getWbotBaileys(messageToSend.ticket.whatsappId);
    const sender = GetSenderFromContact({ contact: contactToSend, isGroup: contact.isGroup });

    const context: any = {};
    if (contact?.msgExpiration > 0) {
      context.ephemeralExpiration = contact.msgExpiration;
    }

    const sign = signMessage 
      ? `*Mensagem encaminhada ${message.contact ? `de ${message.contact.name} ` : ""}:*\n\n`
      : "";

    const mediaUrl = message.mediaUrl?.replace(':8080:8080', ':8080').replace(":443", "");
    const fileName = mediaUrl?.replace(`${process.env.BACKEND_URL}/public/`, "");
    
    const options = buildMediaOptions(message.mediaType, mediaUrl, fileName, sign, message.body);

    const sentMessage = await wbot.sendMessage(sender, options, context);

    // Atualizar ticket após envio
    setTimeout(() => {
      updateTicketByRemoteJid(
        contact.number, 
        messageToSend.ticket.queueId, 
        messageToSend.ticket.userId, 
        "open", 
        0
      );
    }, 1500);

    return sentMessage;
  } catch (error) {
    console.error('Erro ao enviar mídia:', error);
    throw new AppError("ERR_SENDING_WAPP_MSG");
  }
};

const sendTextMessage = async (message: Message, contact: Contact, signMessage: boolean): Promise<WAMessage> => {
  try {
    const { body } = message;
    const { whatsappId, userId, queueId } = message.ticket;

    const context: any = {};
    if (contact?.msgExpiration > 0) {
      context.ephemeralExpiration = contact.msgExpiration;
    }

    const wbot = getWbotBaileys(whatsappId);
    const sender = GetSenderFromContact({ contact: contact, isGroup: contact.isGroup });

    const sign = signMessage 
      ? `*Mensagem encaminhada ${message.contact ? `de ${message.contact.name} ` : ""}:*\n\n`
      : "";

    const sentMessage = await wbot.sendMessage(
      sender,
      {
        text: formatBody(`${sign}${body}`, contact)
      },
      context
    );

    // Atualizar ticket após envio
    setTimeout(() => {
      updateTicketByRemoteJid(contact.number, queueId, userId, "open", 0);
    }, 1500);

    return sentMessage;
  } catch (error) {
    console.error('Erro ao enviar texto:', error);
    throw new AppError("ERR_SENDING_WAPP_MSG");
  }
};

const buildMediaOptions = (
  mediaType: string, 
  mediaUrl: string, 
  fileName: string, 
  sign: string, 
  body: string
): any => {
  const baseOptions: any = {
    fileName
  };

  switch (mediaType) {
    case "video":
      return {
        ...baseOptions,
        video: { url: mediaUrl },
        ...(sign && { caption: sign }),
        ...(!sign && { contextInfo: { forwardingScore: 2, isForwarded: true } })
      };

    case "image":
      return {
        ...baseOptions,
        image: { url: mediaUrl },
        ...(sign && { caption: sign }),
        ...(!sign && { contextInfo: { forwardingScore: 2, isForwarded: true } })
      };

    case "audio":
      return {
        ...baseOptions,
        audio: { url: mediaUrl },
        mimetype: "audio/mp4",
        caption: body,
        ptt: true,
        contextInfo: { forwardingScore: 2, isForwarded: true }
      };

    case "application": {
      const mimetype = `application/${mediaUrl.slice(-3)}`;
      return {
        ...baseOptions,
        document: { url: mediaUrl },
        mimetype,
        caption: body,
        ...(sign && { caption: body }),
        ...(!sign && { contextInfo: { forwardingScore: 2, isForwarded: true } })
      };
    }

    default:
      throw new AppError("ERR_UNSUPPORTED_MEDIA_TYPE");
  }
};

export default ForwardWhatsAppMessageBaileys;
