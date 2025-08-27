import { Sequelize, Op } from "sequelize";
import Expedient from "../../models/Expedient";

interface Request {
  searchParam?: string;
  pageNumber?: string | number;
}

interface Response {
  expedients: Expedient[];
  count: number;
  hasMore: boolean;
}

const ListService = async ({

  searchParam = "",
  pageNumber = "1"
}: Request): Promise<Response> => {
  const whereCondition = {
    [Op.or]: [
      {
        "$Expedient.name$": Sequelize.where(
          Sequelize.fn("LOWER", Sequelize.col("Expedient.name")),
          "LIKE",
          `%${searchParam.toLowerCase()}%`
        )
      }
    ]
  };
  const limit = 20;
  const offset = limit * (+pageNumber - 1);

  const { count, rows: expedients } = await Expedient.findAndCountAll({
    where: whereCondition,
    limit,
    offset,
    order: [["name", "ASC"]],
  });

  const hasMore = count > offset + expedients.length;

  return {
    expedients,
    count,
    hasMore
  };
};

export default ListService;
