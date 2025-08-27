import { where } from 'sequelize';
import Ticket from "../../models/Ticket";
import AppError from "../../errors/AppError";
import UpdateCommandFromContactIdService from '../ContactServices/UpdateCommandFromContactIdService';

const DeleteTicketService = async (id: string): Promise<Ticket> => {
  const ticket = await Ticket.findOne({
    where: { id }
  });

  if (!ticket) {
    throw new AppError("ERR_NO_TICKET_FOUND", 404);
  }

  //await UpdateCommandService({number:ticket.contact.number,isGroup:false})


  await UpdateCommandFromContactIdService({contactId:ticket.contactId})

  await ticket.destroy();

  return ticket;
};

export default DeleteTicketService;
