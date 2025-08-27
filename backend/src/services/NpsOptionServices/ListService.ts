import { Sequelize, Op } from "sequelize";

import NpsOption from "../../models/NpsOption";

interface Request {
  npsSurveyId: number | string;
  searchParam?: string;
  pageNumber?: string | number;
}

interface Response {
  npsOptions: NpsOption[];
  count: number;
  hasMore: boolean;
}

const ListCategoryClsService = async ({
  npsSurveyId,
  searchParam = "",
  pageNumber = "1"
}: Request): Promise<Response> => {
  const whereCondition = {
    npsSurveyId,
    [Op.or]: [
      {
        "$NpsOption.description$": Sequelize.where(
          Sequelize.fn("LOWER", Sequelize.col("NpsOption.description")),
          "LIKE",
          `%${searchParam.toLowerCase()}%`
        )
      }
    ]
  };
  const limit = 20;
  const offset = limit * (+pageNumber - 1);

  const { count, rows: npsOptions } = await NpsOption.findAndCountAll({
    where: whereCondition,
    limit,
    offset,
    order: [["order", "ASC"]],
  });

  const hasMore = count > offset + npsOptions.length;

  return {
    npsOptions,
    count,
    hasMore
  };
};

export default ListCategoryClsService;
