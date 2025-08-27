import { Op } from "sequelize";
import Ticket from "../models/Ticket";
const add = require('date-fns/add')

const CheckContactOpenTicketsReturnIdRecent = async (
  contactId: number
)=> {
  const ticket = await Ticket.findOne({
    where: { contactId, status: { [Op.or]: ["open", "pending"]},  
  }
  });

  const dateMore = +add(new Date(ticket.createdAt.getTime()), {seconds: 15})


  if(new Date().getTime() < dateMore ){
    return ticket

  }else{
    
    return 
  }

};




export default CheckContactOpenTicketsReturnIdRecent;
