import { Sequelize, Op, where } from "sequelize";
import Contact from "../../models/Contact";
import Queue from "../../models/Queue";
import Ticket from "../../models/Ticket";
import User from "../../models/User";

interface Request {
  searchParam?: string;
  pageNumber?: string;
  searchContactId?: string;
  searchUserId?: string;
  searchInitialDate?: string;
  searchFinalDate?: string;
  showAll?: string;
  numberPrefix?: string;
  invertPrefix?: string;
}

interface Response {
  contacts: Contact[];
  count: number;
  hasMore: boolean;
}

const ListContactsAdminService = async ({
  searchParam = "",
  pageNumber = "1",
  searchContactId,
  searchUserId,
  searchInitialDate,
  searchFinalDate,
  showAll,
  numberPrefix,
  invertPrefix
}: Request): Promise<Response> => {
  console.log("Serviço de busca de contatos admin");
  
  const whereCondition: any = {};
  
  if (searchParam) {
    whereCondition[Op.or] = [
      {
        name: where(
          Sequelize.fn("LOWER", Sequelize.col("Contact.name")),
          "LIKE",
          `%${searchParam.toLowerCase().trim()}%`
        )
      },
      { number: { [Op.like]: `%${searchParam.toLowerCase().trim()}%` } },
      { email: { [Op.like]: `%${searchParam.toLowerCase().trim()}%` } }
    ];
  }

  if (searchContactId) {
    whereCondition.id = searchContactId;
  }

  if (searchInitialDate && searchFinalDate) {
    whereCondition.createdAt = {
      [Op.between]: [+new Date(searchInitialDate), +new Date(searchFinalDate)]
    };
  }

  if (numberPrefix) {
    if (invertPrefix === "true") {
      whereCondition.number = {
        [Op.notLike]: `${numberPrefix}%`
      };
    } else {
      whereCondition.number = {
        [Op.like]: `${numberPrefix}%`
      };
    }
  }

  const limit = 20;
  const offset = limit * (+pageNumber - 1);

  const includeOptions: any[] = [
    { 
      model: Queue, 
      as: "queue", 
      attributes: ["name", "id", "color"] 
    },
    {
      model: Ticket,
      as: "tickets",
      attributes: ["id", "status", "createdAt", "updatedAt"],
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "name"]
        }
      ]
    }
  ];

  const { count, rows: contacts } = await Contact.findAndCountAll({
    where: whereCondition,
    limit,
    offset,
    order: [["createdAt", "DESC"]],
    include: includeOptions,
    distinct: true
  });

  const hasMore = count > offset + contacts.length;

  return {
    contacts,
    count,
    hasMore
  };
};

export default ListContactsAdminService; 