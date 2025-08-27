import Sequelize from "sequelize";
import User from "../../models/User";
import Queue from "../../models/Queue";
import Whatsapp from "../../models/Whatsapp";
import ApiToken from "../../models/ApiToken";

interface Request {
  searchParam?: string;
  contactId?: number | string;
  pageNumber?: string | number;
  status?: string;
}

interface Response {
  apiTokens: ApiToken[];
  count: number;
  hasMore: boolean;
}

const ListService = async ({
  searchParam,
  pageNumber = "1",

}: Request): Promise<Response> => {
  let whereCondition = {};
  const limit = 20;
  const offset = limit * (+pageNumber - 1);

  if (searchParam) {
    whereCondition = {
      [Sequelize.Op.or]: [{
        "$ApiToken.name$": Sequelize.where(
          Sequelize.fn("LOWER", Sequelize.col("ApiToken.name")),
          "LIKE",
          `%${searchParam.toLowerCase()}%`
        )
      },{}]
    };
  }

  const { count, rows: apiTokens } =
    await ApiToken.findAndCountAll({
      where: whereCondition,
      limit,
      offset,
      order: [["createdAt", "DESC"]],
      include: [
        { model: Whatsapp, as: "whatsapp", attributes: ["name"] },
        { model: Queue, as: "queue", attributes: ["name"] },
        { model: User, as: "user", attributes: ["name"] }
      ]
    });

  const hasMore = count > offset + apiTokens.length;

  return {
    apiTokens,
    count,
    hasMore
  };
};

export default ListService;
