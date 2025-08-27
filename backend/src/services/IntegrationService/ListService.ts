import Sequelize from "sequelize";
import Integration from "../../models/Integration";

interface Request {
  searchParam?: string;
  contactId?: number | string;
  pageNumber?: string | number;
  status?: string;
  integrationType?: string;
}

interface Response {
  integrations: Integration[];
  count: number;
  hasMore: boolean;
}

const ListService = async ({
  searchParam,
  pageNumber = "1",
  integrationType
}: Request): Promise<Response> => {
  let whereCondition = {};
  const limit = 20;
  const offset = limit * (+pageNumber - 1);

  if (searchParam) {
    whereCondition = {
      [Sequelize.Op.or]: [{
        "$Integration.name$": Sequelize.where(
          Sequelize.fn("LOWER", Sequelize.col("Integration.name")),
          "LIKE",
          `%${searchParam.toLowerCase()}%`
        )
      },{}]
    };
  }

  if (integrationType) {
    whereCondition = {
      integrationType
    };
  }

  const { count, rows: integrations } =
    await Integration.findAndCountAll({
      where: whereCondition,
      limit,
      offset,
      order: [["createdAt", "DESC"]],

    });

  const hasMore = count > offset + integrations.length;

  return {
    integrations,
    count,
    hasMore
  };
};

export default ListService;
