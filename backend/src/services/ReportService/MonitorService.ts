import { Op } from "sequelize";
import Ticket from "../../models/Ticket"
import Contact from "../../models/Contact";
import User, { userAttributes } from "../../models/User";
import Queue from "../../models/Queue";
import Message from "../../models/Message";
export const MonitorService = async () => {



  let hoje = new Date();

  //+add(new Date(), { minutes: -1 })
  //let hoje = new Date();
  const start = new Date().getTime()
  //let hoje = add(new Date(), { days: -3 })
  console.log("Monitor query >>", hoje)
  hoje.setHours(0, 0, 0, 0);

  const ticketsClosed = await Ticket.findAll({
    where: {
      createdAt: {
        [Op.gte]: hoje,
        [Op.lt]: new Date(hoje.getTime() + 86400000) //86400000
      },
      status: { [Op.or]: ["closed"] },
      isGroup: false,
      source: 2,
    },
    include: [{
      model: Contact,
      as: "contact",
      attributes: ["name"]
    }, {
      model: User,
      as: "user",
      attributes: userAttributes
    }, {
      model: Queue,
      as: "queue",
      attributes: ["name"]
    }, 
     {
      model: Message,
      as: "messages",
      attributes: ["fromMe", "id", "createdAt", "updatedAt", "body"],
    }, 
  
  ],
     order: [
      [{ model: Message, as: 'messages' }, 'createdAt', 'DESC'],
    ], 
  })
  const ticketsOpenPending = await Ticket.findAll({
    where: {
      status: { [Op.or]: ["open","pending"] },
      isGroup: false,
      source: 2,
    },
    include: [{
      model: Contact,
      as: "contact",
      attributes: ["name"]
    }, {
      model: User,
      as: "user",
      attributes: userAttributes
    }, {
      model: Queue,
      as: "queue",
      attributes: ["name"]
    }, 
     {
      model: Message,
      as: "messages",
      attributes: ["fromMe", "id", "createdAt", "updatedAt", "body"],
    }, 
  
  ],
     order: [
      [{ model: Message, as: 'messages' }, 'createdAt', 'DESC'],
    ], 
  })  
  //const tickets = {}
  const tickets = [ ... ticketsClosed, ...ticketsOpenPending]
  console.log("Quantos tickets ? > ", tickets.length)
  const end  = new Date().getTime()
  console.log("Tempo de processamento da Query >> ", end - start , " ms")

  return tickets
}