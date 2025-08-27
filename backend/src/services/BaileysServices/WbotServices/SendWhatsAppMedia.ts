import { WAMessage, AnyMessageContent } from "@whiskeysockets/baileys";

import fs from "fs";
import { exec } from "child_process";
import path from "path";
import ffmpegPath from "@ffmpeg-installer/ffmpeg";
import AppError from "../../../errors/AppError";
import GetTicketWbot from "./GetTicketWbot";
import Ticket from "../../../models/Ticket";
import { mp3ToOgg } from "../../../helpers/TransformAudioFormat";
import { verifyMediaMessage } from "./wbotMessageListener";
import Message from "../../../models/Message";
import GetSenderFromContact from "../../../helpers/GetSenderFromContact";
import CreateMessageService from "../../MessageServices/CreateMessageService";
import { logger } from "../../../utils/logger";

// Fila em memória para gerenciar envio sequencial de mídias
interface MediaQueueInput {
  media: Express.Multer.File;
  ticket: Ticket;
}

interface MediaQueueItem extends MediaQueueInput {
  resolve: (value: WAMessage) => void;
  reject: (error: any) => void;
}

class MediaQueue {
  private queue: MediaQueueItem[] = [];
  private processing = false;

  async add(item: MediaQueueInput): Promise<WAMessage> {
    return new Promise((resolve, reject) => {
      this.queue.push({
        ...item,
        resolve,
        reject
      });
      this.process();
    });
  }

  private async process(): Promise<void> {
    if (this.processing || this.queue.length === 0) {
      return;
    }

    this.processing = true;

    const items = [...this.queue];
    this.queue = [];
    
    await MediaQueue.processItemsSequentially(items);

    this.processing = false;
  }

  private static async processItemsSequentially(items: MediaQueueItem[]): Promise<void> {
    await items.reduce(async (promise, item, index) => {
      await promise;
      
      try {
        // Adiciona um delay entre envios para evitar sobrecarga
        if (index < items.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        const result = await MediaQueue.sendSingleMedia(item);
        item.resolve(result);
      } catch (error) {
        item.reject(error);
      }
    }, Promise.resolve());
  }

  private static async sendSingleMedia({ media, ticket }: MediaQueueItem): Promise<WAMessage> {
    try {
      const wbot = await GetTicketWbot(ticket);
      const pathMedia = media.path;
      let typeMessage = media.mimetype.split("/")[0];

/*     if(typeMessage === "text"){
      typeMessage = "document"
    } */


      let options: AnyMessageContent;
      if (typeMessage === "video") {
        options = {
          video: fs.readFileSync(pathMedia),
          fileName: media.originalname
          // gifPlayback: true
        };
      } else
      if (typeMessage === "image") {
        options = {
          image: fs.readFileSync(pathMedia),
          fileName: media.originalname
          // gifPlayback: true
        };
      } else


      if (typeMessage === "audio") {
        const typeAudio = media.originalname.includes("audio-record-site");
        if (typeAudio) {
          const convert = await mp3ToOgg(media.path);
          options = {
            audio: fs.readFileSync(convert),
            mimetype: typeAudio ? "audio/mp4" : media.mimetype,
            ptt: true
          };
        } else {
          const convert = await mp3ToOgg(media.path);

           options = {
            audio: fs.readFileSync(convert),
            mimetype:  "audio/mp4" ,
            ptt:true
          };
          setTimeout(() => {
            fs.unlinkSync(convert);
          }, 500);
        }
      } else
          
      if (typeMessage === "document") {
        options = {
          document: fs.readFileSync(pathMedia),
          fileName: media.originalname,
          mimetype: media.mimetype
        };
      } else if (typeMessage === "application") {
        options = {
          document: fs.readFileSync(pathMedia),
          fileName: media.originalname,
          mimetype: media.mimetype
        };
      } else {
        options = {
          document: fs.readFileSync(pathMedia),
          fileName: media.originalname,
          mimetype: media.mimetype
        };
      }
      let context = { }
      if(ticket?.contact?.msgExpiration > 0){
        context = { 
          ephemeralExpiration:ticket?.contact?.msgExpiration
        }
      }
      const sender = GetSenderFromContact({ contact: ticket.contact, isGroup: ticket.isGroup });

      const sentMessage = await wbot.sendMessage(
        sender,
        {
          ...options
        },
        {...context}
      );

      // Cria uma mensagem mais informativa para o lastMessage
      const mediaType = media.mimetype.split("/")[0];
      let lastMessageText = "";
      
      switch (mediaType) {
        case "image":
          lastMessageText = "📷 Imagem";
          break;
        case "video":
          lastMessageText = "🎥 Vídeo";
          break;
        case "audio":
          lastMessageText = "🎵 Áudio";
          break;
        case "document":
        case "application":
          lastMessageText = "📄 Documento";
          break;
        default:
          lastMessageText = "📎 Arquivo";
          break;
      }
      
      await verifyMediaMessage(sentMessage, ticket, ticket.contact);
      await ticket.update({ lastMessage: lastMessageText });

      // Para mensagens enviadas, não usar verifyMediaMessage pois ele pode sobrescrever o body
      // Em vez disso, criar a mensagem diretamente
      try {
        const messageData = {
          id: sentMessage.key.id,
          ticketId: ticket.id,
          contactId: undefined, // Mensagem enviada
          body: media.originalname || "",
          fromMe: true,
          read: true,
          mediaUrl: media.filename,
          mediaType: media.mimetype.split("/")[0],
          ack: 1,
          remoteJid: sentMessage.key.remoteJid,
          participant: sentMessage.key.participant,
          dataJson: JSON.stringify(sentMessage)
        };

        await CreateMessageService({ messageData });
      } catch (error) {
        logger.error("Erro ao criar mensagem enviada:", error);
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


      return sentMessage;
    } catch (err) {
    //console.log(err);
      throw new AppError("ERR_SENDING_WAPP_MSG");
    }
  }
}

// Instância global da fila
const mediaQueue = new MediaQueue();

interface Request {
  media: Express.Multer.File;
  ticket: Ticket;
}

const publicFolder = path.resolve(__dirname, "..", "..", "..", "public");

export const processAudio = async (audio: string): Promise<string> => {
  const outputAudio = `${publicFolder}/${new Date().getTime()}.mp3`;
  return new Promise((resolve, reject) => {
    exec(
      `${ffmpegPath.path} -i ${audio} -vn -ab 128k -ar 44100 -f ipod ${outputAudio} -y`,
      (error, _stdout, _stderr) => {
        if (error) reject(error);
        fs.unlinkSync(audio);
        resolve(outputAudio);
      }
    );
  });
};

export const processAudioFile = async (audio: string): Promise<string> => {
  const outputAudio = `${publicFolder}/${new Date().getTime()}.mp3`;
  return new Promise((resolve, reject) => {
    exec(
      `${ffmpegPath.path} -i ${audio} -vn -ar 44100 -ac 2 -b:a 192k ${outputAudio}`,
      (error, _stdout, _stderr) => {
        if (error) reject(error);
        fs.unlinkSync(audio);
        resolve(outputAudio);
      }
    );
  });
};

const SendWhatsAppMedia = async ({
  media,
  ticket
}: Request): Promise<WAMessage> => {
  // Agora usa a fila em memória
  return mediaQueue.add({ media, ticket });
};

export default SendWhatsAppMedia;
