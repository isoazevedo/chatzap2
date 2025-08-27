import AppError from "../../errors/AppError";
import GetDefaultWhatsApp from "../../helpers/GetDefaultWhatsApp";
import Ticket from "../../models/Ticket";
import ShowContactService from "../ContactServices/ShowContactService";
import Whatsapp from "../../models/Whatsapp";

interface Request {
  contactId: number;
  status: string;
  userId?: number;
  queueId?: number;
  protocol?: string;
  whatsappId?:number;
  source?:number;
  apiTokenId?: number; // Adicionado apiTokenId
  timeLimitReopen?: number; // Adicionado timeLimitReopen
}

const CreateTicketIgnoreOpenService = async ({
  contactId,
  status,
  userId,
  queueId,
  whatsappId,
  source,
  apiTokenId, // Adicionado apiTokenId
  timeLimitReopen // Adicionado timeLimitReopen
}: Request): Promise<Ticket> => {
  let whatsapp: Whatsapp
  let whaId = whatsappId
  if(!whaId){
    whatsapp = await GetDefaultWhatsApp();
      whaId =  whatsapp.id
  }else{
    const id = whaId
    whatsapp = await Whatsapp.findByPk(id)
  }

  const { isGroup } = await ShowContactService(contactId);

  const channel = whatsapp.lib

  const ticket = await Ticket.create({
    contactId,
    status,
    isGroup,
    userId,
    queueId,
    channel,
    whatsappId:whaId,
    source,
    apiTokenId, // Adicionado apiTokenId
    timeLimitReopen // Adicionado timeLimitReopen
  })

  const id = ticket.id
  const ticketReturn = await Ticket.findByPk(id, { include: ["contact","whatsapp"] });



  if (!ticketReturn) {
    throw new AppError("ERR_CREATING_TICKET");
  }

  return ticketReturn;
};

export default CreateTicketIgnoreOpenService;