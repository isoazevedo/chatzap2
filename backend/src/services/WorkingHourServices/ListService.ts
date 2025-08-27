import { Sequelize, Op } from "sequelize";
import WorkingHour from "../../models/WorkingHour";

interface Request {
  searchParam?: string;
  pageNumber?: string | number;
  expedientId?: string | number;
}

interface Response {
  workingHours: WorkingHour[];
  count: number;
  hasMore: boolean;
}

const ListService = async ({
  searchParam = "",
  pageNumber = "1",
  expedientId
}: Request): Promise<Response> => {
  const whereCondition = {
    expedientId
  };
  const limit = 100;
  const offset = limit * (+pageNumber - 1);

  const { count, rows: workingHours } = await WorkingHour.findAndCountAll({
    where: whereCondition,
    limit,
    offset,
    order: [["createdAt", "ASC"]],
  });

  const hasMore = count > offset + workingHours.length;

  return {
    workingHours,
    count,
    hasMore
  };
};

export default ListService;
