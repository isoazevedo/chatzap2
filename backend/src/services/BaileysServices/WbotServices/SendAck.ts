import { WASocket  } from "@whiskeysockets/baileys";
import AppError from "../../../errors/AppError";
import GetTicketWbot from "./GetTicketWbot";
import Ticket from "../../../models/Ticket";
import Message from "../../../models/Message";
import { Store } from "../../../libs/baileys/store";
import { Op } from "sequelize";
import { logger } from "../../../utils/logger";

type Session = WASocket & {
  id?: number;
  store?: Store;
};

export const SendAckBYticketId = async ({ ticketId }): Promise<Response> => {
  const ticket = await Ticket.findByPk(ticketId, {
    include: [
      {
        model: Message, 
        as: "messages",
        where: { ack: { [Op.lt]: 4 }, fromMe: false }, 
        order: [["createdAt", "DESC"]], 
        limit: 100 
      },
      "whatsapp"
    ]
  });

  if (!ticket) {
    throw new AppError("ERR_NO_TICKET_FOUND", 404);
  }

  if (ticket.whatsapp.status !== "CONNECTED") return;
  
  if (!ticket?.messages.length) return;

  let wbot: Session;
  try {
    wbot = await GetTicketWbot(ticket);
  } catch (error) {
    logger.error(error);
    return;
  }

  try {
    wbot.sendPresenceUpdate('available');
    setTimeout(() => {
      wbot.sendPresenceUpdate('unavailable');  
    }, 4000);
  } catch (error) {
    logger.error(error);
  }

  // Preparar arrays para operações em lote
  const messageIds = [];
  const keysToRead = [];
  
  // Processar todas as mensagens e coletar dados
  ticket.messages.forEach((message) => {
    try {
      messageIds.push(message.id);
      
      const dataJson = JSON.parse(message.dataJson);
      const key = {
        remoteJid: dataJson?.key?.remoteJid,
        id: dataJson?.key?.id,
      };
      
      if (key.remoteJid && key.id) {
        keysToRead.push(key);
      }
    } catch (error) {
      logger.error("Erro ao processar mensagem:", error);
    }
  });

  try {
    // Atualizar todas as mensagens de uma vez
    if (messageIds.length > 0) {
      await Message.update(
        { ack: 4 },
        { where: { id: { [Op.in]: messageIds } } }
      );
    }

    // Enviar todas as confirmações de leitura de uma vez
    if (keysToRead.length > 0 && wbot) {
      await (wbot as WASocket).readMessages(keysToRead);
      logger.info(`Enviadas ${keysToRead.length} confirmações de leitura para o ticket ${ticketId}`);
    }
  } catch (error) {
    logger.error("Erro ao enviar confirmações de leitura:", error);
  }

  return;
};

export const SendAckBYRemoteJid = async ({ remoteJid }): Promise<Response> => {
  const { rows: messages } = await Message.findAndCountAll({
    limit: 1,
    order: [["createdAt", "DESC"]],
    where: { 
      remoteJid: remoteJid, 
      ack: 0 
    }
  });

  // Processar mensagens sequencialmente para evitar conflitos
  for (const message of messages) {
    const ticketId = message.ticketId;
    await SendAckBYticketId({ ticketId });
  }

  return;
};