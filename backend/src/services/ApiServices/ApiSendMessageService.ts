import ApiToken from "../../models/ApiToken";
import CheckContactNumberBaileys from "../BaileysServices/WbotServices/CheckNumber";
import CreateOrUpdateContactService from "../ContactServices/CreateOrUpdateContactService";
import ApiCreateTicketService from "./ApiCreateTicketService";
import  { SendWhatsAppMessageAsync } from "../BaileysServices/WbotServices/SendWhatsAppMessage";
import SendWhatsAppMedia from "../BaileysServices/WbotServices/SendWhatsAppMedia";
import ShowMessageService from "../MessageServices/ShowMessageService";
import UpdateTicketSingleService from "../TicketServices/UpdateTicketSingleService";
import AppError from "../../errors/AppError";
import Ticket from "../../models/Ticket";

interface ApiSendMessageParams {
  apiToken: ApiToken;
  body: string;
  name: string;
  number: string;
  medias: Express.Multer.File[];
}

// Função recursiva para tentar buscar a mensagem
const tryGetMessage = async (msgId: string, currentDelay: number, maxAttempts: number, attempt: number = 0): Promise<any> => {
  if (attempt >= maxAttempts) {
    return null;
  }
  
  try {
    await new Promise(resolve => setTimeout(resolve, currentDelay));
    const result = await ShowMessageService(msgId);
    console.log("messageSent ----------------------------------------", result);
    return result;
  } catch (error) {
    return tryGetMessage(msgId, currentDelay + 500, maxAttempts, attempt + 1);
  }
};

export const ApiSendMessage = async (
  { apiToken, body, name, number, medias }: ApiSendMessageParams
) => {
  try {
    const {lid, jid}= await CheckContactNumberBaileys(number, apiToken.whatsappId);

    const contactData = {
      name: name || jid,
      number: jid,
      isGroup: false,
      lidOrJid: jid || lid || ""
    };

    let bodyMessage = body;
    let fileName = "";
    if (apiToken.signature) {
      bodyMessage = `*${apiToken.signature}*\n${body}`;
    }

    const contact = await CreateOrUpdateContactService(contactData);
    const timeLimitReopen = apiToken.timeOutTicketReOpen ? new Date(Date.now() + apiToken.timeOutTicketReOpen) : null;
    const ticket = await ApiCreateTicketService({
      contact,
      apiToken,
      status: "apiOpen",
      timeLimitReopen
    });

    let message: any;
    // Reduzido o delay de 1 segundo para 500ms
    await new Promise(resolve => setTimeout(resolve, 500));

    if (medias?.length > 0) {
      // Processa mídias sequencialmente
      const processMedia = async (mediaList: Express.Multer.File[], index: number = 0): Promise<any> => {
        if (index >= mediaList.length) {
          return null;
        }
        
        const media = mediaList[index];
        fileName = media.originalname;
        const result = await SendWhatsAppMedia({
          media: media,
          ticket
        });
        
        if (index < mediaList.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        return processMedia(mediaList, index + 1).then(() => result);
      };
      
      message = await processMedia(medias);
    } else {
      // Usa a versão assíncrona para evitar timeout
      const result = await SendWhatsAppMessageAsync({
        ticket,
        body: bodyMessage
      });
      
      // Para API, vamos aguardar um pouco mais para garantir que a mensagem foi processada
      // mas ainda assim reduzimos o tempo total
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simula o message para manter compatibilidade
      message = { key: { id: `async_${Date.now()}` } };
    }

    console.log("Mensagem enviada", JSON.stringify(message, null, 2))

    const messageId = message.key.id;

    let messageSent;
    const delay = 500; // Reduzido de 1000 para 500ms
    const maxRetries = 20; // Reduzido de 40 para 20
    await new Promise(resolve => setTimeout(resolve, 500)); // Reduzido de 1000 para 500ms
    const antes = new Date().getTime();
    
    messageSent = await tryGetMessage(messageId, delay, maxRetries);
    
    if (!messageId) {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Reduzido de 5000 para 2000ms
    }

    const depois = new Date().getTime();
    console.log(`Tempo total: ${depois - antes} ms`);

    if (!messageSent) {
      console.log("Mensagem não encontrada após várias tentativas.")
    }

    //await new Promise(resolve => setTimeout(resolve, 2500));



    if (apiToken.ticketSetStatus === "open" && !apiToken?.userId) {
      apiToken.ticketSetStatus = "pending"
      //await apiToken.save()
    }



    const ticketData = {
      status: apiToken.ticketSetStatus || "pending",
      timeLimitReopen: apiToken.ticketSetStatus === "closed" ? timeLimitReopen : null,
      apiTokenId: apiToken.id,
      queueId: apiToken.queueId,
      userId: apiToken.userId
    }
    const ticketUpdated: Ticket = await UpdateTicketSingleService({ ticketId: ticket.id, ticketData })


    const apiResponse = {
      contact: {
        name: contact.name,
        number: contact.number
      },
      message: {
        body: bodyMessage || messageSent?.body,
        id: messageSent?.id || messageId,
        fileName: fileName
      },
      ticket: {
        id: ticketUpdated.uuid,
        url: `${process.env.FRONTEND_URL}/tickets/${ticketUpdated.uuid}`,
        status: ticketUpdated.status
      }
    };

    return apiResponse;
  } catch (error) {
    console.error("Erro ao enviar mensagem:", error);
    throw new AppError("Erro ao enviar mensagem.");
  }
};
