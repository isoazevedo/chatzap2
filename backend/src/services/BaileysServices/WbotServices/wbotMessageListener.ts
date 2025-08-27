import { join } from "path";
import { promisify } from "util";
import { writeFile } from "fs";
import * as Sentry from "@sentry/node";

import {
  jidNormalizedUser,
  MessageUpsertType,
  proto,
  WAMessage,
  WAMessageUpdate,
  WASocket,
  getContentType,
  extractMessageContent,
  WAMessageStubType,
  WAMessageContent,
  downloadMediaMessage
} from "@whiskeysockets/baileys";
import Contact from "../../../models/Contact";
import Ticket from "../../../models/Ticket";
import Message from "../../../models/Message";
import { getIO } from "../../../libs/socket";
import CreateMessageService from "../../MessageServices/CreateMessageService";
import { logger } from "../../../utils/logger";
import CreateOrUpdateContactService, { formatNumber } from "../../ContactServices/CreateOrUpdateContactService";
import FindOrCreateTicketService from "../../TicketServices/FindOrCreateTicketService";
import formatBody from "../../../helpers/Mustache";
import { Store } from "../../../libs/baileys/store";
import UpdateTicketService from "../../TicketServices/UpdateTicketService";
import MarkDeleteWhatsAppMessage from "./MarkDeleteWhatsAppMessage";
import QueueReceivedMessages from "../../../jobs/QueueReceivedMessages";
import { getWbotBaileys } from "../../../libs/baileys/wbot";
import { verifyNps } from "../../NpsResultServices/ProcessNpsService";
import moment from "moment";
import Whatsapp from "../../../models/Whatsapp";
import User, { userAttributes } from "../../../models/User";
import { AnyObject } from "yup/lib/types";
import Queue from "../../../models/Queue";
import Tag from "../../../models/Tag";
import { verifyBots } from "./WbotMessageListener/VerifyBots";
import { verifyExpedient } from "../../ExpedientServices/VerifyExpedientService";
import SendWhatsAppMessage from "./SendWhatsAppMessage";
import { responseApiService } from "../../ApiServices/responseApiService";
import ProfilePicCacheService from "./ProfilePicCacheService";

type Session = WASocket & {
  id?: number;
  store?: Store;
};

interface ImessageUpsert {
  messages: proto.IWebMessageInfo[];
  type: MessageUpsertType;
}

function findExpiration(obj: AnyObject): any {
  for (const key in obj) {
    if (typeof obj[key] === "object") {
      const result = findExpiration(obj[key]);
      if (result !== undefined) {
        return result;
      }
    } else if (key === "expiration") {
      return obj[key];
    }
  }
}

const writeFileAsync = promisify(writeFile);
export const normalizeMessageContent = (content: WAMessageContent | null | undefined): WAMessageContent | undefined => {
  content =
    content?.ephemeralMessage?.message?.viewOnceMessage?.message ||
    content?.ephemeralMessage?.message ||
    content?.viewOnceMessage?.message ||
    content ||
    undefined;
  return content;
};

const getTypeMessage = (msg: proto.IWebMessageInfo): string => {
  const viewMessage = JSON.parse(JSON.stringify(msg));

  try {
    const call = ["call_offer_voice", "call_timeout_voice", "call_offer_video", "call_timeout_video"];

    if (call.includes(viewMessage?.messageStubType)) {
      return viewMessage?.messageStubType;
    }

    let quotedMsg = normalizeMessageContent(msg.message)!;
    const msgType = getContentType(quotedMsg)!;
    if (msg.message?.viewOnceMessageV2) {
      return "viewOnceMessageV2";
    }
    if (msg.message?.protocolMessage?.editedMessage) {
      return "editedMessage";
    }

    return msgType;
  } catch (error) {
    logger.error("Falhou o getTypeMessage");
    return "";
  }
};

const getBodyButton = (msg: proto.IWebMessageInfo): string => {
  try {
    if (msg?.message?.buttonsMessage?.contentText) {
      let bodyMessage = `*${msg?.message?.buttonsMessage?.contentText}*`;
      // eslint-disable-next-line no-restricted-syntax
      for (const buton of msg.message?.buttonsMessage?.buttons) {
        bodyMessage += `\n\n${buton.buttonText.displayText}`;
      }
      return bodyMessage;
    }
    if (msg?.message?.listMessage) {
      let bodyMessage = `*${msg?.message?.listMessage?.description}*`;
      // eslint-disable-next-line no-restricted-syntax
      for (const buton of msg.message?.listMessage?.sections[0]?.rows) {
        bodyMessage += `\n\n${buton.title}`;
      }
      return bodyMessage;
    }
    if (msg.message?.viewOnceMessage?.message?.listMessage) {
      const obj = msg.message?.viewOnceMessage?.message.listMessage;
      let bodyMessage = `*${obj.description}*`;
      // eslint-disable-next-line no-restricted-syntax
      for (const buton of obj.sections[0]?.rows) {
        bodyMessage += `\n\n${buton.title}`;
      }

      return bodyMessage;
    }
    if (msg.message?.viewOnceMessage?.message?.buttonsMessage) {
      const obj = msg.message?.viewOnceMessage?.message.buttonsMessage;
      let bodyMessage = `*${obj.contentText}*`;
      // eslint-disable-next-line no-restricted-syntax
      for (const buton of obj?.buttons) {
        bodyMessage += `\n\n${buton.buttonText.displayText}`;
      }
      return bodyMessage;
    }
  } catch (error) {
    logger.error(error);
  }
};

const getBodyMessage = (msg: proto.IWebMessageInfo): string | null => {
  try {
    const type = getTypeMessage(msg);

    if (!type) {
      return;
    }

    let types = {};
    if (msg?.message) {
      types = {
        conversation: msg.message.conversation,
        imageMessage: msg.message.imageMessage?.caption,
        videoMessage: msg.message.videoMessage?.caption,
        extendedTextMessage:
          getBodyButton(msg) ||
          msg?.message?.ephemeralMessage?.message?.extendedTextMessage?.text ||
          msg.message.extendedTextMessage?.text ||
          msg.message?.listMessage?.description,
        buttonsResponseMessage: msg.message.buttonsResponseMessage?.selectedDisplayText,
        listResponseMessage: msg?.message?.listResponseMessage?.title || "Chegou Aqui",
        templateButtonReplyMessage: msg.message?.templateButtonReplyMessage?.selectedId,
        messageContextInfo:
          msg.message.buttonsResponseMessage?.selectedButtonId || msg.message.listResponseMessage?.title,
        buttonsMessage: getBodyButton(msg) || msg.message.listResponseMessage?.title,
        stickerMessage: "sticker",
        contactMessage: "Contato",
        contactsArrayMessage: "Contatos",
        locationMessage: `Localização: ${msg.message.locationMessage?.name || ""}`,
        liveLocationMessage: `Latitude: ${msg.message.liveLocationMessage?.degreesLatitude} - Longitude: ${msg.message.liveLocationMessage?.degreesLongitude}`,
        documentMessage: msg.message.documentMessage?.title,
        audioMessage: "Áudio",
        reactionMessage: msg.message?.reactionMessage?.text,
        ephemeralMessage: msg.message?.ephemeralMessage?.message?.extendedTextMessage?.text,
        protocolMessage: msg.message?.protocolMessage?.type,
        documentWithCaptionMessage: msg.message?.documentWithCaptionMessage?.message?.documentMessage?.caption,
        viewOnceMessageV2: msg.message?.viewOnceMessageV2?.message?.imageMessage?.caption,
        listMessage: getBodyButton(msg) || msg.message?.listMessage?.description,
        viewOnceMessage: getBodyButton(msg),
        editedMessage:
          msg.message?.editedMessage?.message?.protocolMessage?.editedMessage?.conversation ||
          msg.message?.protocolMessage?.editedMessage.conversation ||
          msg.message?.protocolMessage?.editedMessage.extendedTextMessage?.text ||
          msg.message?.editedMessage?.message?.protocolMessage?.editedMessage?.extendedTextMessage?.text,
        templateMessage: msg.message?.templateMessage?.hydratedTemplate?.hydratedContentText,
        ptvMessage: ""
      };
    }
    const objKey = Object.keys(types).find(objKeyz => objKeyz === type);

    if (!objKey && msg?.message) {
      logger.warn(`#### Nao achou o type em getBodyMessage: ${type}
${JSON.stringify(msg?.message)}`);
      Sentry.setExtra("Mensagem", { BodyMsg: msg.message, msg, type });
      Sentry.captureException(new Error("Novo Tipo de Mensagem em getBodyMessage"));
    }

    if (!types[type]) {
      Sentry.setExtra("types[type] Indefinido", { BodyMsg: msg.message, msg, type });
    }

    return types[type];
  } catch (error) {
    logger.error("Falhou o getTypeMessage");
  }
};

export const getQuotedMessage = (msg: proto.IWebMessageInfo): any => {
  const body = extractMessageContent(msg.message)[Object.keys(msg?.message).values().next().value];

  if (!body?.contextInfo?.quotedMessage) return;
  const quoted = extractMessageContent(
    body?.contextInfo?.quotedMessage[Object.keys(body?.contextInfo?.quotedMessage).values().next().value]
  );

  return quoted;
};

const getMeSocket = (wbot: Session) => {
  try {
    return {
      id: jidNormalizedUser((wbot as WASocket).user.id),
      name: (wbot as WASocket).user.name
    };
  } catch (error) {
    logger.error("Falhou getMeSocket o getTypeMessage", error);
  }
};

const getSenderMessage = (msg: proto.IWebMessageInfo, wbot: Session): string => {
  const me = getMeSocket(wbot);
  if (msg.key.fromMe) return me.id;

  const senderId = msg.participant || msg.key.participant || msg.key.remoteJid || undefined;

  return senderId && jidNormalizedUser(senderId);
};

export const getContactMessage = async (msg: proto.IWebMessageInfo, wbot: Session): Promise<ContactData> => {
  try {
    const msgExpiration = findExpiration(msg) || 0;
    const isGroup = msg.key.remoteJid.includes("g.us");

    // Extrai number e lid baseado no novo formato
    let number = "";
    let lid = "";
    let remoteJid = "";
    let contactId = "";

    // Acesso seguro às propriedades que podem não existir no tipo
    const msgKey = msg.key as any;

    if (isGroup) {
      // Para grupos, usa getSenderMessage para identificar o remetente
      contactId = getSenderMessage(msg, wbot);

      // Extrai number do senderPn ou do contactId se terminar com @s.whatsapp.net
      if (msgKey.sender_pn) {
        number = msgKey.sender_pn.replace("@s.whatsapp.net", "");
      } else if (contactId && contactId.includes("@s.whatsapp.net")) {
        number = contactId.replace("@s.whatsapp.net", "");
      }

      // Extrai lid do senderLid ou do contactId se terminar com @lid
      if (msgKey.sender_lid) {
        lid = msgKey.sender_lid.replace("@lid", "");
      } else if (contactId && contactId.includes("@lid")) {
        lid = contactId.replace("@lid", "");
      }

      return {
        remoteJid: msg.key.remoteJid,
        id: number,
        name: msg.pushName,
        number: number,
        lid: lid,
        msgExpiration,
        fromMe: msg?.key?.fromMe
      };
    } else {
      // Para conversas individuais
      remoteJid = msg.key.remoteJid;

      if (remoteJid.includes("@lid")) {
        lid = remoteJid.replace("@lid", "");
        number = msgKey.sender_pn.replace("@s.whatsapp.net", "");
      } else {
        number = remoteJid.replace("@s.whatsapp.net", "");
        lid = msgKey?.sender_lid?.replace("@lid", "") || "";
      }


      // Extrai number apenas do senderPn ou se remoteJid terminar com @s.whatsapp.net

      return {
        remoteJid: msg.key.remoteJid,
        id: number,
        name: msg.key.fromMe ? number : msg.pushName,
        number: number,
        lid: lid,
        msgExpiration,
        fromMe: msg?.key?.fromMe
      };
    }
  } catch (error) {
    logger.error({ cod: "wbotMessageListener 693", error });
  }
};

const findFileName = (obj: any): string | undefined => {
  for (const key in obj) {
    if (typeof obj[key] === "object") {
      const result = findFileName(obj[key]);
      if (result) {
        return result;
      }
    } else if (key === "fileName") {
      return obj[key];
    }
  }
};

const downloadMedia = async (msg: proto.IWebMessageInfo, filename: string = "") => {
  try {
    if (msg.message.ptvMessage) {
      msg.message.videoMessage = msg.message.ptvMessage;
      delete msg.message.ptvMessage;
    }

    logger.info(` > Mensagem entrou na função  download media`);

    let buffer: any;

    // download the message
    buffer = await downloadMediaMessage(msg, "buffer", {});
    const mineType =
      msg.message?.imageMessage ||
      msg.message?.ephemeralMessage?.message?.imageMessage ||
      msg.message?.audioMessage ||
      msg.message?.ephemeralMessage?.message?.audioMessage ||
      msg.message?.videoMessage ||
      msg.message?.ephemeralMessage?.message?.videoMessage ||
      msg.message?.stickerMessage ||
      msg.message?.ephemeralMessage?.message?.stickerMessage ||
      msg.message?.ptvMessage ||
      msg.message?.ephemeralMessage?.message?.ptvMessage ||
      msg.message?.documentMessage ||
      msg.message?.ephemeralMessage?.message?.documentMessage ||
      msg.message?.documentWithCaptionMessage?.message?.documentMessage ||
      msg.message?.ephemeralMessage?.message.documentWithCaptionMessage.message.documentMessage ||
      msg.message?.viewOnceMessageV2?.message?.imageMessage ||
      msg.message?.ephemeralMessage?.message?.viewOnceMessageV2?.message?.imageMessage;
    if (!buffer) {
      logger.error("O download da media falhou");
      logger.info("O download da media falhou");
    }
    if (!filename) {
      filename = findFileName(msg.message);
    }
    if (filename && !filename.includes("repo_")) {
      const ex = filename.toString().split(".").pop();
      const fileName = filename.split(".").shift();
      filename = `${fileName}-${new Date().getTime()}.${ex}`;
    }
    if (!filename) {
      const ext = mineType.mimetype.split("/")[1].split(";")[0];
      filename = `${new Date().getTime()}.${ext}`;
    }
    const media = {
      data: buffer,
      mimetype: mineType.mimetype,
      filename
    };
    return media;
  } catch (error) {
    logger.error({ cod: "o Download da media falhou", error });
    logger.info({ cod: "o Download da media falhou", error });
  }
};
export interface ContactData {
  remoteJid: string;
  id: string;
  name: string;
  number: string;
  lid: string;
  msgExpiration: number;
  fromMe: boolean;
}

// Nova função unificada que combina getContactMessage e verifyContact
export const getAndVerifyContact = async (
  msg: proto.IWebMessageInfo, 
  wbot: Session, 
  pushName: string = null
): Promise<Contact> => {
  try {
    // Primeiro, extrai os dados do contato da mensagem
    const msgContact = await getContactMessage(msg, wbot);
    if (!msgContact) {
      throw new Error("Falha ao extrair dados do contato da mensagem");
    }

    let profilePicUrl: string;

    // Usa o número que já vem formatado do getContactMessage
    const number = msgContact.number || formatNumber(msgContact.id);

    // Primeiro, verifica se o contato já existe no banco
    const existingContact = await Contact.findOne({
      where: { number },
      attributes: ["id", "profilePicUrl", "updatedAt"]
    });

    // Verifica cache em memória usando o serviço centralizado
    const cacheKey = msgContact.id;
    const cachedPic = ProfilePicCacheService.get(cacheKey);
    const now = Date.now();
    const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 horas

    if (cachedPic) {
      // Usa foto do cache
      profilePicUrl = cachedPic;
    } else if (
      existingContact?.profilePicUrl &&
      existingContact.profilePicUrl !== `${process.env.FRONTEND_URL}/nopicture.png` &&
      existingContact.updatedAt &&
      now - existingContact.updatedAt.getTime() < CACHE_TTL
    ) {
      // Usa foto do banco se foi atualizada recentemente (menos de 24h)
      profilePicUrl = existingContact.profilePicUrl;
      // Adiciona ao cache usando o serviço centralizado
      ProfilePicCacheService.set(cacheKey, profilePicUrl);
    } else {
      // Só faz a chamada para API se necessário
      try {
        console.log(` > Mensagem entrou na função getAndVerifyContact ${JSON.stringify(msgContact, null, 2)}`);
        profilePicUrl = await wbot.profilePictureUrl(msgContact.remoteJid);
        // Adiciona ao cache usando o serviço centralizado
        ProfilePicCacheService.set(cacheKey, profilePicUrl);
      } catch {
        profilePicUrl = `${process.env.FRONTEND_URL}/nopicture.png`;
        // Também cacheia a imagem padrão para evitar tentativas repetidas
        ProfilePicCacheService.set(cacheKey, profilePicUrl);
      }
    }

    const contactData = {
      name: msgContact?.name || msgContact.id.replace(/\D/g, ""),
      number,
      profilePicUrl,
      isGroup: msgContact.id.includes("g.us"),
      pushName,
      msgExpiration: msgContact?.msgExpiration,
      fromMe: msgContact?.fromMe,
      lid: msgContact?.lid,
      lidOrJid: msg.key.remoteJid.includes("@lid") ? "lid" : "jid"
    };
    
    if (contactData.isGroup) {
      contactData.number = msgContact.id.replace("@g.us", "");
    }
    
    const contact = await CreateOrUpdateContactService(contactData);
    await new Promise(resolve => setTimeout(resolve, 100));

    return contact;
  } catch (error) {
    logger.error({ cod: "getAndVerifyContact", error });
    throw error;
  }
};

// Função auxiliar para verificar contatos de grupo (mantida para compatibilidade)
const verifyGroupContact = async (msgGroupContact: ContactData, wbot: Session, pushName: string = null): Promise<Contact> => {
  let profilePicUrl: string;

  // Usa o número que já vem formatado
  const number = msgGroupContact.number || formatNumber(msgGroupContact.id);

  // Primeiro, verifica se o contato já existe no banco
  const existingContact = await Contact.findOne({
    where: { number },
    attributes: ["id", "profilePicUrl", "updatedAt"]
  });

  // Verifica cache em memória usando o serviço centralizado
  const cacheKey = msgGroupContact.id;
  const cachedPic = ProfilePicCacheService.get(cacheKey);
  const now = Date.now();
  const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 horas

  if (cachedPic) {
    // Usa foto do cache
    profilePicUrl = cachedPic;
  } else if (
    existingContact?.profilePicUrl &&
    existingContact.profilePicUrl !== `${process.env.FRONTEND_URL}/nopicture.png` &&
    existingContact.updatedAt &&
    now - existingContact.updatedAt.getTime() < CACHE_TTL
  ) {
    // Usa foto do banco se foi atualizada recentemente (menos de 24h)
    profilePicUrl = existingContact.profilePicUrl;
    // Adiciona ao cache usando o serviço centralizado
    ProfilePicCacheService.set(cacheKey, profilePicUrl);
  } else {
    // Só faz a chamada para API se necessário
    try {
      console.log(` > Mensagem entrou na função verifyGroupContact ${JSON.stringify(msgGroupContact, null, 2)}`);
      profilePicUrl = await wbot.profilePictureUrl(msgGroupContact.remoteJid);
      // Adiciona ao cache usando o serviço centralizado
      ProfilePicCacheService.set(cacheKey, profilePicUrl);
    } catch {
      profilePicUrl = `${process.env.FRONTEND_URL}/nopicture.png`;
      // Também cacheia a imagem padrão para evitar tentativas repetidas
      ProfilePicCacheService.set(cacheKey, profilePicUrl);
    }
  }

  const contactData = {
    name: msgGroupContact?.name || msgGroupContact.id.replace(/\D/g, ""),
    number,
    profilePicUrl,
    isGroup: msgGroupContact.id.includes("g.us"),
    pushName,
    msgExpiration: msgGroupContact?.msgExpiration,
    fromMe: msgGroupContact?.fromMe,
    lid: msgGroupContact?.lid,
    lidOrJid: msgGroupContact.remoteJid.includes("@lid") ? "lid" : "jid"
  };
  if (contactData.isGroup) {
    contactData.number = msgGroupContact.id.replace("@g.us", "");
  }
  const contact = await CreateOrUpdateContactService(contactData);
  await new Promise(resolve => setTimeout(resolve, 100));

  return contact;
};

export const getQuotedMessageId = (msg: proto.IWebMessageInfo): string => {
  if (!msg.message) return null;
  const body = extractMessageContent(msg.message)[Object.keys(msg?.message).values().next().value];

  return body?.contextInfo?.stanzaId;
};

const verifyQuotedMessage = async (msg: proto.IWebMessageInfo): Promise<Message | null> => {
  if (!msg?.message) return null;
  const quoted = getQuotedMessageId(msg);

  if (!quoted) return null;

  const quotedMsg = await Message.findOne({
    where: { id: quoted }
  });

  if (!quotedMsg) return null;

  return quotedMsg;
};

export const verifyMediaMessage = async (
  msg: proto.IWebMessageInfo,
  ticket: Ticket,
  contact: Contact
): Promise<Message> => {
  try {
    console.log(` > Mensagem entrou na função verifyMediaMessage ${JSON.stringify(msg, null, 2)}`);
    const quotedMsg = await verifyQuotedMessage(msg);
    const media = await downloadMedia(msg);

    if (!media) {
      logger.error("Falha 477: Falha no download da mensagem");
    }

    if (!media.filename) {
      const ext = media.mimetype.split("/")[1].split(";")[0];
      media.filename = `${new Date().getTime()}.${ext}`;
    }

    try {
      await writeFileAsync(join(__dirname, "..", "..", "..", "..", "public", media.filename), media.data, "base64");
    } catch (err) {
      logger.error(err);
    }
    const body = getBodyMessage(msg);
    const messageData = {
      id: msg.key.id,
      ticketId: ticket.id,
      contactId: msg.key.fromMe ? undefined : contact.id,
      body: body || media.filename || "",
      fromMe: msg.key.fromMe,
      read: msg.key.fromMe,
      mediaUrl: media.filename,
      mediaType: media.mimetype.split("/")[0],
      reactionMessage: msg.message?.reactionMessage,
      quotedMsgId: quotedMsg?.id,
      ack: 0,
      remoteJid: msg.key.remoteJid,
      participant: msg.key.participant,
      dataJson: JSON.stringify(msg)
    };
    if (messageData.remoteJid.includes("g.us")) {
      messageData.ack = 3;
    }

    await ticket.update({
      lastMessage: body || media.filename
    });

    const newMessage = await CreateMessageService({ messageData });

    return newMessage;
  } catch (error) {
    logger.error("Falha 528: Falha no download da mensagem");
  }
};

export const verifyMessageBaileys = async (
  msg: proto.IWebMessageInfo,
  ticket: Ticket,
  contact: Contact
): Promise<Message> => {
  const quotedMsg = await verifyQuotedMessage(msg);

  const body = getBodyMessage(msg);

  const messageData = {
    id: msg.key.id,
    ticketId: ticket.id,
    contactId: msg.key.fromMe ? undefined : contact.id,
    body: body || "",
    reactionMessage: msg.message?.reactionMessage,
    fromMe: msg.key.fromMe,
    mediaType: getTypeMessage(msg),
    read: msg.key.fromMe,
    quotedMsgId: quotedMsg?.id || msg.message?.reactionMessage?.key?.id,
    ack: 0,
    remoteJid: msg.key.remoteJid,
    participant: msg.key.participant,
    dataJson: JSON.stringify(msg)
  };

  await ticket.update({
    lastMessage: body
  });

  if (messageData.remoteJid.includes("g.us")) {
    messageData.ack = 3;
  }

  if (messageData.mediaType == "reactionMessage") {
    messageData.mediaType = "extendedTextMessage";
  }

  if (messageData.mediaType == "contactMessage") {
    messageData.mediaType = "vcard";
  }

  if (messageData.mediaType == "locationMessage") {
    messageData.mediaType = "location";
  }
  if (getTypeMessage(msg) === "editedMessage") {
    messageData.id =
      msg.message?.editedMessage?.message?.protocolMessage?.key?.id || msg.message.protocolMessage.key.id;
  }

  return CreateMessageService({ messageData });
};

const isValidMsg = (msg: proto.IWebMessageInfo): boolean => {
  if (msg.key.remoteJid === "status@broadcast") return false;
  const msgType = getTypeMessage(msg);
  const ifType =
    msgType === "protocolMessage" ||
    msgType === "conversation" ||
    msgType === "editedMessage" ||
    msgType === "templateMessage" ||
    msgType === "ptvMessage" ||
    msgType === "locationMessage" ||
    msgType === "extendedTextMessage" ||
    msgType === "audioMessage" ||
    msgType === "videoMessage" ||
    msgType === "imageMessage" ||
    msgType === "documentMessage" ||
    msgType === "stickerMessage" ||
    msgType === "buttonsResponseMessage" ||
    msgType === "listResponseMessage" ||
    msgType === "contactMessage" ||
    msgType === "contactsArrayMessage" ||
    msgType === "reactionMessage" ||
    msgType === "viewOnceMessageV2" ||
    msgType === "call_offer_voice" ||
    msgType === "call_timeout_voice" ||
    msgType === "call_offer_video" ||
    msgType === "call_timeout_video" ||
    msgType === "documentWithCaptionMessage" ||
    msgType === "listMessage";

  return !!ifType;
};

const verifyQueue = async (
  wbot: Session,
  msg: proto.IWebMessageInfo,
  ticket: Ticket,
  contact: Contact,
  whatsapp: Whatsapp
) => {
  const { queues, greetingMessage } = whatsapp;

  if (queues.length === 1) {
    const isExpedient = await verifyExpedient({ ticket, ticketData: { queueId: queues[0].id } });
    if (!isExpedient) return;
    await UpdateTicketService({
      ticketData: { queueId: queues[0].id, reason: "any", status: ticket.status },
      ticketId: ticket.id
    });

    if (greetingMessage.length > 5 && !msg.key.fromMe) {
      const body = formatBody(`\u200e${greetingMessage}`, contact);
      const jid = `${contact.number}@${ticket.isGroup ? "g.us" : "s.whatsapp.net"}`;
      await wbot.sendPresenceUpdate("composing", jid);
      let context = {};
      if (contact?.msgExpiration > 0) {
        context = {
          ephemeralExpiration: contact?.msgExpiration
        };
      }

      setTimeout(async () => {
        const sentMessage = await SendWhatsAppMessage({
          body,
          ticket
        });

        await verifyMessageBaileys(sentMessage, ticket, contact);
      }, 1500);
    }
    return;
  }
};

const handleMessage = async (msg: proto.IWebMessageInfo, whatsappId: number, whatsapp: Whatsapp): Promise<any> => {
  try {
    const messageExists = await Message.findByPk(msg.key.id, { include: ["ticket"] });
    if (messageExists) {
      await messageExists.update({ successAt: new Date() });
      //messageLogger(msg.key.id).info(`Tentativa de reprocessamento de mensagem mas ja existe no banco de dados`)
      return messageExists.ticket;
    }

    //messageLogger(msg.key.id).info(`Mensagem iniciou o processamento`)
    if (!isValidMsg(msg)) return;
    const bodyMessage = getBodyMessage(msg);
    //messageLogger(msg.key.id).info(`Mensagem obteve o body: ${bodyMessage}`)
    const wbot = getWbotBaileys(whatsappId);
    //messageLogger(msg.key.id).info(`Mensagem obteve o wbot: ${wbot.id}`)

    let msgContact: any;
    let groupContact: Contact | undefined;

    const msgType = getTypeMessage(msg);
    //messageLogger(msg.key.id).info(`Mensagem descobriu o tipo: ${msgType}`)

    const hasMedia =
      msg.message?.audioMessage ||
      msg.message?.ephemeralMessage?.message?.audioMessage ||
      msg.message?.imageMessage ||
      msg.message?.ephemeralMessage?.message?.imageMessage ||
      msg.message?.videoMessage ||
      msg.message?.ephemeralMessage?.message?.videoMessage ||
      msg.message?.documentMessage ||
      msg.message?.ephemeralMessage?.message?.documentMessage ||
      msg.message?.ptvMessage ||
      msg.message?.ephemeralMessage?.message?.ptvMessage ||
      msg.message?.stickerMessage ||
      msg.message?.ephemeralMessage?.message?.stickerMessage ||
      msg.message?.documentWithCaptionMessage?.message?.documentMessage ||
      msg.message?.ephemeralMessage?.message.documentWithCaptionMessage?.message?.documentMessage ||
      msg.message?.viewOnceMessageV2?.message?.imageMessage ||
      msg.message?.ephemeralMessage?.message.viewOnceMessageV2?.message?.imageMessage;
    if (msg.key.fromMe) {
      //if (/\u200e/.test(bodyMessage)) return;

      if (
        !hasMedia &&
        msgType !== "conversation" &&
        msgType !== "editedMessage" &&
        msgType !== "templateMessage" &&
        msgType !== "extendedTextMessage" &&
        msgType !== "vcard" &&
        msgType !== "contactsArrayMessage" &&
        msgType !== "viewOnceMessage" &&
        msgType !== "reactionMessage" &&
        msgType !== "contactMessage" &&
        msgType !== "locationMessage" &&
        msgType !== "call_offer_voice" &&
        msgType !== "call_timeout_voice" &&
        msgType !== "call_offer_video" &&
        msgType !== "call_timeout_video"
      )
        return;
    }
    msgContact = await getAndVerifyContact(msg, wbot, msg.key.fromMe ? null : msg?.pushName);
    //messageLogger(msg.key.id).info(`Extraindo contato do msg: ${JSON.stringify(msgContact, null, 2)}`)

    const isGroup = msg.key.remoteJid?.endsWith("@g.us");
    //messageLogger(msg.key.id).info(`Mensagem descobriu se e grupo: ${isGroup}`)
    if (isGroup) {
      const grupoMeta = await wbot.groupMetadata(msg.key.remoteJid);
      const msgGroupContact = {
        number: grupoMeta.id,
        remoteJid: msg.key.remoteJid,
        id: grupoMeta.id,
        name: grupoMeta.subject,
        lid: grupoMeta.id,
        msgExpiration: 0,
        fromMe: false
      };
      groupContact = await verifyGroupContact(msgGroupContact, wbot, msg.key.fromMe ? null : msg?.pushName);
      //messageLogger(msg.key.id).info(`contato do grupo: ${JSON.stringify(groupContact, null, 2)}`)
    }
    const contact = msgContact; // msgContact já é um Contact agora, não mais ContactData
    //messageLogger(msg.key.id).info(`Criou ou encontrou o contato: ${JSON.stringify(contact, null, 2)}`)
    if (whatsapp.farewellMessage && formatBody(whatsapp.farewellMessage, contact) === bodyMessage) {
      const ticket = { id: -2 };
      //messageLogger(msg.key.id).info(`Mengem de despedida, fim do processamento`)
      return ticket;
    }

    const ticket = await FindOrCreateTicketService({
      contact,
      whatsappId: wbot.id!,
      groupContact,
      channel: "baileys",
      key: msg.key
    });

    if (ticket.status === "npsOpen") {
      //messageLogger(msg.key.id).info(`Descobriu que o ticket esta com status npsOpen inicia a função verifyNps`)
      const ticketNps = await verifyNps({ ticket, whatsappId: wbot.id, bodyMessage, fromMe: msg.key.fromMe });
      return ticketNps;
    }

    if (hasMedia) {
      //messageLogger(msg.key.id).info(`Descobriu que e midia inicia a função verifyMediaMessage`)
      await verifyMediaMessage(msg, ticket, contact);
      logger.info(`11 - passo > Mensagem descobriu que e midia ${moment().format("YYYY-MM-DD HH:mm")}`);
    } else {
      //messageLogger(msg.key.id).info(`Descobriu que e texto inicia a função verifyMessageBaileys`)
      await verifyMessageBaileys(msg, ticket, contact);
      logger.info(`11 - passo > Mensagem descobriu que e texto ${moment().format("YYYY-MM-DD HH:mm")}`);
    }

    if (msgType === "call_offer_voice" || msgType === "call_offer_video") {
      if (!whatsapp.callEnabled) {
        //messageLogger(msg.key.id).info(`Descobriu que e call inicia a função callReturnMessage`)
        const number = formatNumber(msg.key.remoteJid) + "@s.whatsapp.net";

        await SendWhatsAppMessage({
          body: whatsapp.callReturnMessage,
          ticket: ticket
        });

        /*         await wbot.sendMessage(number, {
                  text: whatsapp.callReturnMessage
                }); */
        await wbot.rejectCall(msg.key.id, msg.key.remoteJid).catch(() => null);

        // return ticket
      } else {
        return ticket;
      }
    }

    if (!msg?.key?.fromMe && ticket.status === "apiOpen") {
      //messageLogger(msg.key.id).info(`Descobriu que e apiOpen inicia a função responseApiService`)
      const ticketApi = await responseApiService({ ticket, body: bodyMessage });
      return ticketApi;
    }

    if (!ticket.queue && !isGroup && !msg.key.fromMe && !ticket.userId && whatsapp.queues.length >= 1) {
      //messageLogger(msg.key.id).info(`Iniciando a função verifyQueue`)
      await verifyQueue(wbot, msg, ticket, contact, whatsapp);
    }
    if (!ticket.queue && !isGroup && !msg.key.fromMe && !ticket.userId && whatsapp.queues.length > 1) {
      //messageLogger(msg.key.id).info(`Iniciando a função verifyBots`)
      await verifyBots(wbot, msg, ticket, contact, whatsapp);
    }

    if (ticket) {
      //messageLogger(msg.key.id).info(`Iniciando a função updateTicket unreadMessages`)
      let unreadMessages;

      if (!ticket.isGroup) {
        unreadMessages = await Message.count({
          where: {
            ticketId: ticket.id,
            ack: 0,
            fromMe: false
          }
        });
      } else {
        unreadMessages = await Message.count({
          where: {
            ticketId: ticket.id,
            ack: 3,
            fromMe: false
          }
        });
      }
      await ticket.update({ unreadMessages });
      //messageLogger(msg.key.id).info(`Atualizando o ticket com unreadMessages: ${unreadMessages}`)
      await ticket.reload({
        include: [
          {
            model: Contact,
            as: "contact",
            attributes: [
              "id",
              "name",
              "number",
              "email",
              "profilePicUrl",
              "countErrorsBot",
              "fixedQueueId",
              "msgExpiration"
            ],
            include: ["extraInfo", "queue"]
          },
          {
            model: User,
            as: "user",
            attributes: userAttributes
          },
          {
            model: Queue,
            as: "queue",
            attributes: [
              "id",
              "name",
              "color",
              "timeIdlenessGren",
              "timeIdlenessYellow",
              "timeIdlenessOrange",
              "timeOpeningGren",
              "timeOpeningYellow",
              "timeOpeningOrange"
            ]
          },
          {
            model: Tag,
            as: "tags",
            attributes: ["id", "name", "color"]
          },
          {
            model: Whatsapp,
            as: "whatsapp",
            attributes: [
              "id",
              "name",
              "lib",
              "countErrorsBot",
              "messageOnErrorsBot",
              "webhookUrl",
              "webhookLimitMinutes",
              "webhookLimitHours",
              "countMaxMsgReturnWebhook"
            ]
          },
          {
            model: Message,
            as: "messages",
            attributes: ["fromMe", "id", "createdAt", "updatedAt", "body"]
          }
        ]
      });
      //messageLogger(msg.key.id).info(`Atualizando o ticket com unreadMessages: ${unreadMessages}`)
      const io = getIO();
      io.to(ticket.status).to("notification").to(ticket.id.toString()).emit("ticket", {
        action: "update",
        ticket
      });
    }
    return ticket;
  } catch (err) {
    Sentry.captureException(err);
    logger.error(`Error handling whatsapp message: Err: ${err}`);
    //messageLogger(msg.key.id).info(`Erro no handling whatsapp message: Err: ${err}`)
  }
};
const handleMsgAck = async (msg: WAMessage, chat: number | null | undefined) => {
  await new Promise(r => setTimeout(r, 500));
  console.log("handleMsgAck >>>>>>>>>>", chat);
  const io = getIO();
  try {
    const messageToUpdate = await Message.findByPk(msg.key.id, {
      include: [
        "contact",
        {
          model: Message,
          as: "quotedMsg",
          include: ["contact"]
        }
      ]
    });
    if (!messageToUpdate) return;

    // Determina o novo valor do ack
    let newAckValue: number;

    if (!chat || chat === null || chat === undefined) {
      // Se chat for null/undefined, usa 1 como valor padrão
      newAckValue = 1;
    } else {
      // Garante que chat seja um número válido
      newAckValue = typeof chat === "number" ? chat : 1;
    }

    // Obtém o valor atual do ack da mensagem
    const currentAck = messageToUpdate.ack || 0;

    // Só atualiza se o novo valor for maior que o atual
    if (newAckValue > currentAck) {
      await messageToUpdate.update({ ack: newAckValue });

      io.to(messageToUpdate.ticketId.toString()).emit("appMessage", {
        action: "update",
        message: messageToUpdate
      });
    }
  } catch (err) {
    Sentry.captureException(err);
    logger.error(`Error handling message ack. Err: ${err}`);
  }
};

const filterMessages = (msg: WAMessage): boolean => {
  /*   if (msg.message?.protocolMessage){
      logger.warn("msg.message?.protocolMessage")
      return false;} */
  if (msg.message?.protocolMessage?.editedMessage) {
    return true;
  }
  if (msg.message?.protocolMessage) {
    return false;
  }

  if (msg.message?.ephemeralMessage?.message?.protocolMessage) {
    logger.warn("msg.message?.ephemeralMessage?.message?.protocolMessage");
    return false;
  }
  if (msg.message?.keepInChatMessage) {
    logger.warn("msg.message?.keepInChatMessage");
    return false;
  }
  if (msg.message?.pinInChatMessage) {
    logger.warn("msg.message?.pinInChatMessage");
    return false;
  }

  if (
    [
      WAMessageStubType.REVOKE,
      WAMessageStubType.E2E_DEVICE_CHANGED,
      WAMessageStubType.E2E_IDENTITY_CHANGED,
      WAMessageStubType.CIPHERTEXT
    ].includes(msg.messageStubType)
  )
    return false;

  return true;
};

const wbotMessageListenerBaileys = async (wbot: Session): Promise<void> => {
  try {
    wbot.ev.on("messages.upsert", async (messageUpsert: ImessageUpsert) => {
      const messages = messageUpsert.messages.filter(filterMessages).map(msg => msg);

      if (!messages) return;

      messages.forEach(async (message: proto.IWebMessageInfo) => {
        if (message.key.remoteJid === "status@broadcast") {
          return;
        }
        //await new Promise(r => setTimeout(r, 500));

        //messageLogger(message.key.id).info(`Mensagem recebida pela baileys - ${message.key.id}`)
        QueueReceivedMessages.add(
          "newMessage",
          { message, whatsappId: wbot.id },
          { removeOnComplete: true, removeOnFail: true }
        );
        //messageLogger(message.key.id).info(`Mensagem adicionada na fila`)
      });
    });

    wbot.ev.on("call", async ([call]) => {
      const messageStubType = `call_${call.status.toLowerCase()}_${call.isVideo ? "video" : "voice"}`;
      if (call.status === "offer" || call.status === "timeout") {
        const message = {
          key: {
            remoteJid: call.from,
            fromMe: false,
            id: call.id
          },
          messageStubType
        };
        //messageLogger(message.key.id).info(`Mensagem recebida pela baileys} - ${message.key.id}`)
        QueueReceivedMessages.add(
          "newMessage",
          { message, whatsappId: wbot.id },
          { removeOnComplete: true, removeOnFail: true }
        );
        //messageLogger(message.key.id).info(`Mensagem adicionada na fila`)
      }
    });

    wbot.ev.on("messages.update", (messageUpdate: WAMessageUpdate[]) => {
      if (messageUpdate.length === 0) return;
      messageUpdate.forEach(async (message: WAMessageUpdate) => {
        (wbot as WASocket)!.readMessages([message.key]);
        const msgUp = { ...messageUpdate };
        if (msgUp["0"]?.update.messageStubType === 1 && msgUp["0"]?.key.remoteJid !== "status@broadcast") {
          MarkDeleteWhatsAppMessage(msgUp["0"]?.key.remoteJid, null, msgUp["0"]?.key.id);
        }
        handleMsgAck(message, message.update.status);
      });
    });
  } catch (error) {
    logger.error(`Erro no wbotMessageListenerBaileys`, error);
  }
};

export { wbotMessageListenerBaileys, handleMessage, handleMsgAck, getTypeMessage, getBodyMessage };
