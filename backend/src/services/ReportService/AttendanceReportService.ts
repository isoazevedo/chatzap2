import Ticket from "../../models/Ticket"
import Message from "../../models/Message"
import moment from "moment";
import User from "../../models/User"
import Queue from "../../models/Queue"
import { Op } from "sequelize";


interface Request {
  searchParam?: string;
  pageNumber?: string | number;
  filterParams?: any;
}

interface Response {
  reportData: any
}

interface ReportData {
  totalTickets: number,
  tmaTotalMoment: string;
  tmaTotalMedioMoment: string;
  tmeTotalMoment: string;
  tmeTotalMedioMoment: string;
  ticketsAnswered: number;
  dataUsers: any;
  dataQueuesWitchPercent: any;
  countPending: number;
  countClosed: number;
  countOpenGeneral: number;


}

const convertForHours = (milliseconds: number) => {
  if (isNaN(milliseconds)) {
    return "00:00:00";
  } else {
    const dur = moment.duration(milliseconds, 'milliseconds');
    const horas = moment.utc(dur.asMilliseconds()).format(" HH:mm:ss");
    const days = dur.days();
    const result = ((days === 1 ? days + " dia " : "") || (days > 1 ? days + " dias " : "")) + horas

    return result;
  }
}


const AttendanceReportService = async ({ filterParams

}: Request): Promise<Response> => {

  const { initialDate, finalDate, currentQueue, currentUser, source, typeOfDate } = filterParams
  const sourceNumber = Number(source)
  
  // Tratar currentUser - pode vir como string JSON ou objeto
  let user;
  if (typeof currentUser === 'string') {
    try {
      user = JSON.parse(currentUser);
    } catch (error) {
      console.error('Erro ao fazer parse de currentUser:', error);
      user = { id: -1, name: "Todos" }; // valor padrão
    }
  } else {
    user = currentUser || { id: -1, name: "Todos" };
  }

  // Tratar currentQueue - pode vir como string JSON ou objeto  
  let queue;
  if (typeof currentQueue === 'string') {
    try {
      queue = JSON.parse(currentQueue);
    } catch (error) {
      console.error('Erro ao fazer parse de currentQueue:', error);
      queue = { id: -1, name: "Todos" }; // valor padrão
    }
  } else {
    queue = currentQueue || { id: -1, name: "Todos" };
  }

  const startedDate = new Date(initialDate);
  const endDate = new Date(finalDate);
  let whereCondition = {}

  if (typeOfDate === "createdAt") {
    if (user.id !== -1) {
      whereCondition = {
        createdAt: { [Op.between]: [startedDate, endDate] },
        userId: user.id
      };
    } else
      if (queue.id !== -1) {
        whereCondition = {
          createdAt: { [Op.between]: [startedDate, endDate] },
          queueId: queue.id
        };
      } else
        if (queue.id !== -1 && user.id !== -1) {
          whereCondition = {
            createdAt: { [Op.between]: [startedDate, endDate] },
            queueId: queue.id,
            userId: user.id
          };
        }
        else {
          whereCondition = {
            createdAt: { [Op.between]: [startedDate, endDate] },
            //status:'closed'

          };
        }
  } else
    if (typeOfDate === "updatedAt") {
      if (user.id !== -1) {
        whereCondition = {
          updatedAt: { [Op.between]: [startedDate, endDate] },
          userId: user.id
        };
      } else
        if (queue.id !== -1) {
          whereCondition = {
            updatedAt: { [Op.between]: [startedDate, endDate] },
            queueId: queue.id
          };
        } else
          if (queue.id !== -1 && user.id !== -1) {
            whereCondition = {
              updatedAt: { [Op.between]: [startedDate, endDate] },
              queueId: queue.id,
              userId: user.id
            };
          }
          else {
            whereCondition = {
              updatedAt: { [Op.between]: [startedDate, endDate] },
              //status:'closed'

            };
          }
    }



  if (sourceNumber === 1 || sourceNumber === 2) {
    whereCondition = {
      ...whereCondition,
      source: sourceNumber
    }
  } else {
    whereCondition = {
      ...whereCondition,
      source: {
        [Op.or]: [1, 2] // busca tickets com source 1 ou 2
      }
    }
  }




  const { rows: users } = await User.findAndCountAll({
    attributes: ["name", "id"],


  });

  const { rows: queues } = await Queue.findAndCountAll({
    attributes: ["name", "id"],
  });



  const { count, rows: tickets } = await Ticket.findAndCountAll({
    where: whereCondition,
    order: [["createdAt", "DESC"]],
    include: [
      { model: Message, as: "messages", attributes: ["createdAt", "fromMe"] },
      { model: User, as: "user", attributes: ["id", "name"] },
    ]
  });
  let tmaTotal = 0, tmaIndex = 0, tmeTotal = 0, tmeIndex = 0, listAllTickets = [], listTicketsByUser = [], countPending = 0, countClosed = 0, countOpenGeneral = 0;
  for (const key in tickets) {
    const ticket = tickets[key];
    listAllTickets.push(ticket);
    if (ticket.updatedAt && ticket.createdAt && ticket.status === 'closed' && ticket.userId) {
      const tma = (new Date(ticket.updatedAt).getTime() - new Date(ticket.createdAt).getTime())
      tmaTotal += tma
      tmaIndex += 1;
    }
    if (ticket.status === 'pending') {
      countPending++
    }
    if (ticket.status === 'closed') {
      countClosed++
    }
    if (ticket.status === 'open') {
      countOpenGeneral++
    }

    if (ticket.firstHumanInteraction && ticket.updatedAt && ticket.createdAt && ticket.status === 'closed' && ticket.userId) {
      const tme = (new Date(ticket.firstHumanInteraction).getTime() - new Date(ticket.createdAt).getTime())
      tmeTotal += tme
      tmeIndex += 1;
    }


  }

  let dataQueues = [];
  let ticketQueueIndex = 0;
  let totalTicketsIdex = 0;

  for (let index = 0; index < queues.length; index++) {
    const queue = queues[index];
    ticketQueueIndex += 1;

    let ticketsByQueue = tickets.filter(t => t.status === 'closed').filter(t => t.queueId === queue.id).filter(t => t.userId !== null)
    totalTicketsIdex += ticketsByQueue.length
    let statisticsByQueue = { queue: queue.name, qtdAtendimentos: ticketsByQueue.length }
    if (ticketsByQueue.length) {
      dataQueues.push(statisticsByQueue)
    }
  }


  let dataUsers = [];
  for (let index = 0; index < users.length; index++) {
    const user = users[index];
    let ticketsByUser = tickets.filter(t => t.userId === user.id && t.status === 'closed')
    let name = user.name.toString();
    let tmaTotalUser = 0;
    let tmaTotalUserIndex = 0;
    let tmeTotalUser = 0;
    let tmeTotalUserIndex = 0;
    let countOpen = 0;

    let countClosed = 0;


    for (let index = 0; index < ticketsByUser.length; index++) {
      const ticketByUser = ticketsByUser[index];   // separa os tickets por usuario
      if (ticketByUser.updatedAt && ticketByUser.createdAt && ticketByUser.status === 'closed' && ticketByUser.userId) {
        const tma = (new Date(ticketByUser.updatedAt).getTime() - new Date(ticketByUser.createdAt).getTime())
        if (ticketByUser.status === 'closed') {
          countClosed++
        }
        listTicketsByUser.push(ticketByUser);
        tmaTotalUser += tma
        tmaTotalUserIndex += 1;
      }
      if (ticketByUser.firstHumanInteraction && ticketByUser.updatedAt && ticketByUser.createdAt && ticketByUser.status === 'closed' && ticketByUser.userId) {
        const tme = (new Date(ticketByUser.firstHumanInteraction).getTime() - new Date(ticketByUser.createdAt).getTime())
        tmeTotalUser += tme
        tmeTotalUserIndex += 1;
      }

    }
    let tmaUserMedioMoment = convertForHours(tmaTotalUser / tmaTotalUserIndex)

    let momentTmaTotalUser = convertForHours(tmaTotalUser)


    let momentTmeTotalUser = convertForHours(tmeTotalUser)


    let tmeUserMedioMoment = convertForHours(tmeTotalUser / tmeTotalUserIndex)





    let statisticsByUser = {
      name: name, qtdAtendimentos: ticketsByUser.length, countOpen: countOpen, countClosed: countClosed,
      porcentagemAtendimentos: (ticketsByUser.length / tmaIndex * 100).toFixed(1), tma: tmaUserMedioMoment, tme: tmeUserMedioMoment,
      tmeTotalUser: momentTmeTotalUser, tmaTotalUser: momentTmaTotalUser, ticketsAnswered: tmeTotalUserIndex
    }
    if (ticketsByUser.length) {
      dataUsers.push(statisticsByUser)
    }


  }
  let tmaTotalMoment = convertForHours(tmaTotal);

  let tmaTotalMedioMoment = convertForHours(tmaTotal / tmaIndex);

  let tmeTotalMoment = convertForHours(tmeTotal);

  let tmeTotalMedioMoment = convertForHours(tmeTotal / tmeIndex);


  const totalQueues = dataQueues.reduce((acc, p) => acc + p.qtdAtendimentos, 0)

  let dataQueuesWitchPercent = []

  for (let index = 0; index < dataQueues.length; index++) {
    const dataQueue = dataQueues[index];

    const percent = (dataQueue.qtdAtendimentos / totalQueues * 100).toFixed(1)

    dataQueuesWitchPercent.push({ ...dataQueue, percent })
  }

  const reportData: ReportData = {
    totalTickets: tmaIndex,
    tmaTotalMoment: tmaTotalMoment,
    tmaTotalMedioMoment: tmaTotalMedioMoment,
    tmeTotalMoment,
    tmeTotalMedioMoment,
    ticketsAnswered: tmeIndex,
    dataUsers,
    dataQueuesWitchPercent,
    countPending,
    countClosed,
    countOpenGeneral

  }

  return {
    reportData
  };
};

export default AttendanceReportService;
