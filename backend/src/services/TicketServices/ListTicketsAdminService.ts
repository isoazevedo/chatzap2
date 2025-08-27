import { Op, Filterable, Includeable, Sequelize } from "sequelize";
import Ticket from "../../models/Ticket";
import Contact from "../../models/Contact";
import Message from "../../models/Message";
import Queue from "../../models/Queue";
import Tag from "../../models/Tag";
import { intersection } from "lodash";
import TicketTag from "../../models/TicketTag";
import Whatsapp from "../../models/Whatsapp";
import User, { userAttributes } from "../../models/User";
import moment from "moment";
interface Request {
  searchParam?: string;
  pageNumber?: string;
  status?: string;
  date?: string;
  updatedAt?: string;
  showAll?: string;
  userId: string;
  withUnreadMessages?: string;
  queueIds: number[];
  userIds: number[];
  tags: number[];
  tab: string;
  searchContactId: string;
  searchUserId: string;
  searchInitialDate:string;
  searchFinalDate:string;
  ticketId: string;
  ticketUUID: string;
}

interface Response {
  tickets: Ticket[];
  count: number;
  hasMore: boolean;
}

let ListTicketsAdminService = async ({
  searchParam = "",
  pageNumber = "1",
  queueIds,
  tags,
  tab,
  status,
  showAll,
  searchContactId,
  searchUserId,
  searchInitialDate,
  searchFinalDate,
  ticketId,
  ticketUUID

}: Request): Promise<Response> => {

  let contactId = searchContactId ? { contactId: +searchContactId } : { contactId: { [Op.gt]: 0 } }
  let operadorId = searchUserId ? { userId: +searchUserId } : { userId: { [Op.or]: [{ [Op.gt]: 0 }, null] } }
  let ticketIdCondition = ticketId ? { id: +ticketId } : { id: { [Op.gt]: 0 } }
  let ticketUUIDCondition = ticketUUID ? { uuid: ticketUUID } : { uuid: { [Op.not]: null } }


  let filterDate = {
    createdAt: {
      [Op.between]: [searchInitialDate ? moment(searchInitialDate).toDate() : moment('2020-01-01').toDate()  , searchFinalDate ? moment(searchFinalDate).toDate() : moment().toDate()]
    }
  };


  let whereCondition: Filterable["where"] = {
  };
  let includeCondition: Includeable[];

  const start = new Date().getTime()

  if (tab === "search") {
    whereCondition = {
      ...contactId,
      ...operadorId,
     ...filterDate,
     ...ticketIdCondition,
     ...ticketUUIDCondition
    }
  } else
  {
/*     whereCondition = {
      [Op.or]: [{ ...users }, { status: "pending" }],
      queueId: { [Op.or]: [queueIds, null] }
    } */
  }

  includeCondition = [
    {
      model: Contact,
      as: "contact",
      attributes: ["id", "name", "number", "email", "profilePicUrl"],
      include: ["queue"]
    },
    {
      model: Queue,
      as: "queue",
      attributes: ["id", "name", "color", "timeIdlenessGren", "timeIdlenessYellow", "timeIdlenessOrange", "timeOpeningGren", "timeOpeningYellow", "timeOpeningOrange"]
    },
    {
      model: Tag,
      as: "tags",
      attributes: ["id", "name", "color"]
    }
    ,
    {
      model: Whatsapp,
      as: "whatsapp",
      attributes: ["id", "name"]
    }
    ,
    {
      model: User,
      as: "user",
      attributes: userAttributes
    },
    {
      model: Message,
      as: "messages",
    }
  ];

  if (showAll === "true") {
    whereCondition = { queueId: { [Op.or]: [queueIds, null] }, status: { [Op.not]: "api" } };
  }

  if (status) {
    whereCondition = {
      ...whereCondition,
      status
    };
  }




  if (tab === "search") {

    if (searchParam.length > 2) {
      const messagesFilter = [];
      const messages = await Message.findAll({
        where: {
          body: Sequelize.where(
            Sequelize.fn("LOWER", Sequelize.col("body")),
            "LIKE",
            `%${searchParam.toLowerCase().trim()}%`
          )
        },
        attributes: ["body", "ticketId"],
        order: [["createdAt", "DESC"]],
        limit: 20,

      });
      for (let message of messages) {

        if (message) {
          messagesFilter.push(message.ticketId)
        }
      }

      whereCondition = {
        ...whereCondition,
        id: {
          [Op.in]: messagesFilter
        }
      };
    }
    if (Array.isArray(tags) && tags.length > 0) {
      const ticketsTagFilter = [];
      for (let tag of tags) {
        const ticketTags = await TicketTag.findAll({ where: { tagId: tag } })
        if (ticketTags) {
          ticketsTagFilter.push(ticketTags.map(t => t.ticketId))
        }
      }

      const ticketsIntersection: number[] = intersection(...ticketsTagFilter);

      whereCondition = {
        ...whereCondition,
        id: {
          [Op.in]: ticketsIntersection
        }
      };
    }

  }

  console.log("whereCondition", whereCondition);

  const limit = 10;
  const offset = limit * (+pageNumber - 1);
  const { count, rows: tickets } = await Ticket.findAndCountAll({
    where: whereCondition,
    include: includeCondition,
    distinct: true,
    limit,
    offset,
    order: [["updatedAt", "DESC"]],
    subQuery: false
  });

  const hasMore = count > offset + tickets.length;

  const end = new Date().getTime()

  console.log("Tempo de retorno da query : " ,`${end -start} ms` )

  console.log("Tickes : " ,JSON.stringify(tickets, null, 2) )

  return {
    tickets,
    count,
    hasMore
  };
};

export default ListTicketsAdminService;
