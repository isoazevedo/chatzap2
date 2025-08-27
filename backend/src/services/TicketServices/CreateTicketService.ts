import AppError from "../../errors/AppError";
import CheckContactOpenTickets from "../../helpers/CheckContactOpenTickets";
import Ticket from "../../models/Ticket";
import ShowContactService from "../ContactServices/ShowContactService";
import { getIO } from "../../libs/socket";
import ShowTicketService from "./ShowTicketService";
import Whatsapp from "../../models/Whatsapp";
import { Op } from "sequelize";

interface Request {
  contactId: number;
  status: string;
  userId: number;
  queueId?: number;
  source: number;
  forceCreate?: boolean;
  whatsappId: number;
  apiTokenId?: number; // Added apiTokenId
  timeLimitReopen?: Date; // Added timeLimitReopen
}

const CreateTicketService = async ({
  contactId,
  status,
  source,
  userId,
  queueId,
  forceCreate,
  whatsappId,
  apiTokenId, // Added apiTokenId
  timeLimitReopen // Added timeLimitReopen
}: Request): Promise<Ticket> => {

  !forceCreate  && await CheckContactOpenTickets(contactId);
  const { isGroup } = await ShowContactService(contactId);


  await Ticket.update({
    timeLimitReopen: null
  },{
    where: { contactId, timeLimitReopen: { [Op.ne]: null } }
  })
  await Ticket.update({
    status: "closed"
  },{
    where: { contactId, status: { [Op.notIn]: ["open", "pending", "closed"] } } // Atualiza para "closed" se o status for diferente de open, pending ou closed
  })

  let whatsapp


  if(whatsappId){
    whatsapp = await Whatsapp.findByPk(whatsappId)
  }else{
    whatsapp = await Whatsapp.findOne({where:{
      isDefault:true
    }})
  }
  if(!whatsapp){
    whatsapp = await Whatsapp.findOne()
  }


  const { id }: Ticket = await whatsapp.$create("ticket", {
    createdAt: new Date(),
    contactId,
    status,
    source,
    isGroup,
    userId,
    queueId,
    channel: whatsapp.lib,
    whatsappId,
    apiTokenId, // Added apiTokenId
    timeLimitReopen // Added timeLimitReopen
  });

  const ticket = await  ShowTicketService(id)

  if (!ticket) {
    throw new AppError("ERR_CREATING_TICKET");
  }

  const io = getIO();

  io.to(ticket.id.toString())
    .emit("ticket", {
      action: "update",
      ticket
    });

  return ticket;
};

export default CreateTicketService;
