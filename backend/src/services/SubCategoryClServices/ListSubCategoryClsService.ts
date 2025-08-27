import { Sequelize, Op } from "sequelize";
import SubCategoryClassification from "../../models/SubCategoryClassification";

interface Request {
  searchParam?: string;
  pageNumber?: string | number;
}

interface Response {
  subCategoryClassifications: SubCategoryClassification[];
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
        "$SubCategoryClassification.name$": Sequelize.where(
          Sequelize.fn("LOWER", Sequelize.col("SubCategoryClassification.name")),
          "LIKE",
          `%${searchParam.toLowerCase()}%`
        )
      },
      { }
    ]
  };
  const limit = 20;
  const offset = limit * (+pageNumber - 1);

  const { count, rows: subCategoryClassifications } = await SubCategoryClassification.findAndCountAll({
    where: whereCondition,
    limit,
    offset,
    order: [["name", "ASC"]],
  });

  const hasMore = count > offset + subCategoryClassifications.length;

  return {
    subCategoryClassifications,
    count,
    hasMore
  };
};

export default ListCategoryClsService;
