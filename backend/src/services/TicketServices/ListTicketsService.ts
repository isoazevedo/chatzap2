import { Op, Filterable, Includeable, Sequelize } from "sequelize";
import { startOfDay, endOfDay, parseISO } from "date-fns";
import Ticket from "../../models/Ticket";
import Contact from "../../models/Contact";
import Message from "../../models/Message";
import Queue from "../../models/Queue";
import ShowUserService from "../UserServices/ShowUserService";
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
}

interface Response {
  tickets: Ticket[];
  count: number;
  hasMore: boolean;
}

let ListTicketsService = async ({
  searchParam = "",
  pageNumber = "1",
  queueIds,
  tags,
  tab,
  status,
  date,
  updatedAt,
  showAll,
  userId,
  withUnreadMessages,
  searchContactId,
  searchUserId,
  searchInitialDate,
  searchFinalDate,
  userIds
}: Request): Promise<Response> => {

  let contactId = searchContactId ? { contactId: +searchContactId } : { contactId: { [Op.gt]: 0 } }
  let operadorId = searchUserId ? { userId: +searchUserId } : { userId: { [Op.gt]: 0 } }
  let users = userIds.length > 0 ? { userId: { [Op.or]: [userIds, null] } } : { userId}

  let filterDate = {
    createdAt: {
      [Op.between]: [searchInitialDate ? moment(searchInitialDate).toDate() : moment('2020-01-01').toDate()  , searchFinalDate ? moment(searchFinalDate).toDate() : moment().toDate()]
    }
  };


  let whereCondition: Filterable["where"] = {
  };
  let includeCondition: Includeable[];


  if (tab === "search") {
    whereCondition = {
      ...contactId,
      ...operadorId,
      ...filterDate
    }
  } else {
    whereCondition = {
      [Op.or]: [{ ...users }, { status: "pending" }],
      queueId: { [Op.or]: [queueIds, null] }
    }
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



  if (date) {
    whereCondition = {
      createdAt: {
        [Op.between]: [+startOfDay(parseISO(date)), +endOfDay(parseISO(date))]
      }
    };
  }

  if (updatedAt) {
    whereCondition = {
      createdAt: {
        [Op.between]: [+startOfDay(parseISO(updatedAt)), +endOfDay(parseISO(updatedAt))]
      }
    };
  }

  if (withUnreadMessages === "true") {
    const user = await ShowUserService(userId);
    const userQueueIds = user.queues.map(queue => queue.id);

    whereCondition = {
      [Op.or]: [{ userId }, { status: "pending" }],
      queueId: { [Op.or]: [userQueueIds, null] },
      unreadMessages: { [Op.gt]: 0 }
    };
  }



  const limit = 50;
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



  return {
    tickets,
    count,
    hasMore
  };
};

export default ListTicketsService;
