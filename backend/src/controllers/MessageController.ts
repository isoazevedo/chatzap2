import { Request, Response } from "express";
import AppError from "../errors/AppError";
import SetTicketFirstHumanInteraction from "../helpers/SetTicketFirstHumanInteraction";
import SetTicketMessagesAsRead from "../helpers/SetTicketMessagesAsRead";
import { getIO } from "../libs/socket";
import Message from "../models/Message";
import ListMessagesService from "../services/MessageServices/ListMessagesService";
import ShowTicketService from "../services/TicketServices/ShowTicketService";
import Whatsapp from "../models/Whatsapp";
import SendWhatsAppMessageBaileys, { SendWhatsAppMessageAsync } from "../services/BaileysServices/WbotServices/SendWhatsAppMessage";
import SendWhatsAppMediaBaileys from "../services/BaileysServices/WbotServices/SendWhatsAppMedia"
import GetMessageService from "../services/MessageServices/GetMessagesService";
import DeleteWhatsAppMessageBaileys from "../services/BaileysServices/WbotServices/DeleteWhatsAppMessage";
import ForwardWhatsAppMessageBaileys from "../services/BaileysServices/WbotServices/ForwardWhatsAppMessage";
import { logger } from "../utils/logger";
import { WAMessage } from "@whiskeysockets/baileys";
import * as Sentry from "@sentry/node";

import SendWhatsContactsMessage from "../services/BaileysServices/WbotServices/SendWhatsContactsMessage";
import SendWhatsLocationMessage from "../services/BaileysServices/WbotServices/SendWhatsLocationMessage";

// Fila simples em memória para processar múltiplas mídias com intervalo
class SimpleMediaQueue {
  private queue: Array<{
    media: Express.Multer.File;
    ticket: any;
  }> = [];
  private processing = false;
  private interval = 1500; // 1,5 segundos

  add(media: Express.Multer.File, ticket: any): void {
    this.queue.push({ media, ticket });
    this.process();
  }

  private async process(): Promise<void> {
    if (this.processing || this.queue.length === 0) {
      return;
    }

    this.processing = true;

    // eslint-disable-next-line no-await-in-loop
    while (this.queue.length > 0) {
      const item = this.queue.shift();
      if (item) {
        try {
          // eslint-disable-next-line no-await-in-loop
          await SendWhatsAppMediaBaileys({ 
            media: item.media, 
            ticket: item.ticket
          });
        } catch (error) {
          Sentry.captureException(error);
          logger.error("Erro ao processar mídia na fila:", error);
        }

        // Aguarda 1,5 segundos antes de processar a próxima mídia
        if (this.queue.length > 0) {
          // eslint-disable-next-line no-await-in-loop
          await new Promise(resolve => setTimeout(resolve, this.interval));
        }
      }
    }

    this.processing = false;
  }
}

// Instância global da fila
const mediaQueue = new SimpleMediaQueue();


type IndexQuery = {
  pageNumber: string;
};

type MessageData = {
  body: string;
  fromMe: boolean;
  locationId: number;
  read: boolean;
  quotedMsg?: Message;
  number?: string;
  contacts: string[];
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { ticketId } = req.params;
  const { pageNumber } = req.query as IndexQuery;
  const userId = +req.user.id



  const { count, messages, ticket, hasMore } = await ListMessagesService({
    pageNumber,
    ticketId
  });


  if (ticket.userId === userId && ticket.status === "open") {
    try {
      SetTicketMessagesAsRead(ticket);
    } catch (error) {
      Sentry.captureException(error);
      logger.error("Algo deu errado ao setar as mensagens com lidas")
    }
    
  }


  if (ticket.isGroup && (ticket.status === "open" || ticket.status === "pending")) {
    try {
      SetTicketMessagesAsRead(ticket);
    } catch (error) {
      Sentry.captureException(error);
      logger.error("Algo deu errado ao setar as mensagens com lidas")
    }
    
  }


  return res.json({ count, messages, ticket, hasMore });
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const { ticketId } = req.params;
  const { body, quotedMsg, locationId , contacts }: MessageData = req.body;
  const userId = req.user.id;
  const medias = req.files as Express.Multer.File[];
  const ticket = await ShowTicketService(ticketId);
  SetTicketFirstHumanInteraction(ticket)

  try {
    let message: WAMessage;

    if (contacts?.length > 0) {
      await SendWhatsContactsMessage({ contacts, ticket });
      SetTicketMessagesAsRead(ticket);
      return res.status(200).json({ message: "Contatos enviados com sucesso" });
    }

    if (locationId) {
      message = await SendWhatsLocationMessage({ locationId, ticket });
      SetTicketMessagesAsRead(ticket);
      return res.status(200).json(message);
    }

    if (medias && medias.length > 0) {
      // Adiciona todas as mídias na fila e retorna imediatamente
      medias.forEach(media => {
        mediaQueue.add(media, ticket);
      });

      // Processa as mídias em background
      setTimeout(() => {
        SetTicketMessagesAsRead(ticket);
        logger.info(`${medias.length} mídia(s) adicionada(s) à fila de processamento`);
      }, 100);

      // Retorna imediatamente com status de processamento
      return res.status(200).json({ 
        message: `${medias.length} mídia(s) adicionada(s) à fila de processamento`,
        processing: true,
        mediaCount: medias.length
      });
    } else {
      // Usa a versão assíncrona para evitar timeout no frontend
      const result = await SendWhatsAppMessageAsync({ body, ticket, quotedMsg });
      SetTicketMessagesAsRead(ticket);
      return res.status(200).json({ 
        message: "Mensagem enviada com sucesso",
        success: result.success,
        processing: true
      });
    }
  } catch (error) {
    Sentry.captureException(error);
    logger.error(error);
    return res.status(500).json("error");
  }
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { messageId } = req.params;

  let message: Message

  const msg = await GetMessageService({ id: messageId })


    message = await DeleteWhatsAppMessageBaileys(messageId)

 




  const io = getIO();
  io.to(message.ticketId.toString()).emit("appMessage", {
    action: "update",
    message
  });

  return res.send();
};

export const send = async (
  req: Request,
  res: Response
): Promise<Response> => {
      const { whatsappId } = req.params as unknown as { whatsappId: number };
    const messageData: MessageData = req.body;
  const medias = req.files as Express.Multer.File[];

  try {
    const whatsapp = await Whatsapp.findByPk(whatsappId);

    if (!whatsapp) {
      throw new Error('Não foi possível realizar a operação');
    }

    if (messageData.number === undefined) {
      throw new Error('O número é obrigatório');
    }

    const { number, body } = messageData;

    if (medias) {
      await Promise.all(
        medias.map(async (media: Express.Multer.File) => {
          req.app.get('queues')
            .messageQueue.add('SendMessage', {
              whatsappId,
              data: {
                number,
                body: media.originalname,
                mediaPath: media.path
              }
            }, { removeOnComplete: true, attempts: 3 });
        })
      );
    } else {
      req.app.get('queues')
        .messageQueue.add('SendMessage', {
          whatsappId,
          data: {
            number,
            body
          }
        }, { removeOnComplete: true, attempts: 3 });
    }

    return res.send({ mensagem: 'Mensagem enviada' });
  } catch (err: any) {
    if (Object.keys(err).length === 0) {
      throw new AppError("ERR_SENDING_WAPP_MSG", 403);
    } else {
      throw new AppError("ERR_SENDING_WAPP_MSG", 403);
    }
  }
};


export const forward = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { currentContacts, message, signMessage } = req.body;

    // Validação dos dados recebidos
    if (!currentContacts || !Array.isArray(currentContacts) || currentContacts.length === 0) {
      return res.status(400).json({ error: "Contatos são obrigatórios" });
    }

    if (!message || !message.id) {
      return res.status(400).json({ error: "Mensagem é obrigatória" });
    }

    // Filtrar contatos válidos
    const validContacts = currentContacts.filter(contact => contact && contact.id);

    if (validContacts.length === 0) {
      return res.status(400).json({ error: "Nenhum contato válido encontrado" });
    }

    const forwardData = {
      currentContacts: validContacts,
      message,
      signMessage: signMessage !== undefined ? signMessage : true
    };

    await ForwardWhatsAppMessageBaileys(forwardData);

    return res.status(200).json({ message: "Mensagens encaminhadas com sucesso" });
  } catch (error) {
    console.error('Erro ao encaminhar mensagens:', error);
    return res.status(500).json({ error: "Erro interno do servidor" });
  }
};