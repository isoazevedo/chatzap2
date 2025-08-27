import { Sequelize, Op } from "sequelize";
import CategoryClassification from "../../models/CategoryClassification";

interface Request {
  searchParam?: string;
  pageNumber?: string | number;
}

interface Response {
  categoryClassifications: CategoryClassification[];
  count: number;
  hasMore: boolean;
}

const ListCategoryClsService = async ({
  searchParam = "",
  pageNumber = "1"
}: Request): Promise<Response> => {
  const whereCondition = {
    [Op.or]: [
      {
        "$CategoryClassification.name$": Sequelize.where(
          Sequelize.fn("LOWER", Sequelize.col("CategoryClassification.name")),
          "LIKE",
          `%${searchParam.toLowerCase()}%`
        )
      },
      { }
    ]
  };
  const limit = 20;
  const offset = limit * (+pageNumber - 1);

  const { count, rows: categoryClassifications } = await CategoryClassification.findAndCountAll({
    where: whereCondition,
    limit,
    offset,
    order: [["name", "ASC"]],
  });

  const hasMore = count > offset + categoryClassifications.length;

  return {
    categoryClassifications,
    count,
    hasMore
  };
};

export default ListCategoryClsService;
