import moment from "moment";
import { getIO } from "../../libs/socket";
import Message from "../../models/Message";
import Ticket from "../../models/Ticket";
import { logger } from "../../utils/logger";

export interface MessageData {
  id: string;
  ticketId: number;
  body: string;
  contactId?: number;
  fromMe?: boolean;
  read?: boolean;
  mediaType?: string;
  mediaUrl?: string;
  timestamp?:number;
  quotedMsgId?:string;
}
interface Request {
  messageData: MessageData;
}

const CreateMessageService = async ({
  messageData
}: Request): Promise<Message> => {

  logger.info(`9 - passo > Entrou na funcao de criacao da mensagem ${moment().format("YYYY-MM-DDTHH:mm")}`)
  if(messageData.quotedMsgId){
    const message = await Message.findByPk(messageData.quotedMsgId)
    if(!message){
      messageData.quotedMsgId = undefined
    }
  }

  console.log(messageData.quotedMsgId)
  await Message.upsert(messageData);

  const message = await Message.findByPk(messageData.id, {
    include: [
      "contact",
      {
        model: Ticket,
        as: "ticket",
        include: ["contact", "queue" ,"user", "whatsapp"]
      },
      {
        model: Message,
        as: "quotedMsg",
        include: ["contact"]
      }
    ]
  });

  if (!message) {
    logger.error(`Falha ao criar a mensagem  ${moment().format("YYYY-MM-DDTHH:mm")}`)
    throw new Error("ERR_CREATING_MESSAGE");
  }

  /* if(message.ticket.status === "apiOpen")return */
  const io = getIO();

  logger.info(`10 - passo > Envia o socket da mensagens ${moment().format("YYYY-MM-DDTHH:mm")}`)

  io.to(message.ticketId.toString())
    .to(message.ticket.status)
    .to("notification")
    .emit("appMessage", {
      action: "create",
      message,
      ticket: message.ticket,
      contact: message.ticket.contact
    });

  return message;
};

export default CreateMessageService;
