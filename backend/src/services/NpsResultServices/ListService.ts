import { Sequelize, Op } from "sequelize";
import NpsResult from "../../models/NpsResult";

interface Request {
  searchParam?: string;
  pageNumber?: string | number;
}

interface Response {
  npsResults: NpsResult[];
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
        "$NpsSurvey.comment$": Sequelize.where(
          Sequelize.fn("LOWER", Sequelize.col("NpsSurvey.comment")),
          "LIKE",
          `%${searchParam.toLowerCase()}%`
        )
      },
      { }
    ]
  };
  const limit = 20;
  const offset = limit * (+pageNumber - 1);

  const { count, rows: npsResults } = await NpsResult.findAndCountAll({
    where: whereCondition,
    limit,
    offset,
    order: [["createdAt", "ASC"]],
  });

  const hasMore = count > offset + npsResults.length;

  return {
    npsResults,
    count,
    hasMore
  };
};

export default ListService;
