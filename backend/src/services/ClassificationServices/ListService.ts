import { Sequelize, Op } from "sequelize";
import Classification from "../../models/Classification";

interface Request {
  searchParam?: string;
  pageNumber?: string | number;
}

interface Response {
  classifications: Classification[];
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
        "$Classification.description$": Sequelize.where(
          Sequelize.fn("LOWER", Sequelize.col("Classification.description")),
          "LIKE",
          `%${searchParam.toLowerCase()}%`
        )
      },
      { }
    ]
  };
  const limit = 20;
  const offset = limit * (+pageNumber - 1);

  const { count, rows: classifications } = await Classification.findAndCountAll({
    where: whereCondition,
    limit,
    offset,
    order: [["name", "ASC"]],
  });

  const hasMore = count > offset + classifications.length;

  return {
    classifications,
    count,
    hasMore
  };
};

export default ListService;
