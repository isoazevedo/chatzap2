import NotWorkingHour from "../../models/NotWorkingHour";

interface Request {
  searchParam?: string;
  pageNumber?: string | number;
  expedientId?: string | number;
}

interface Response {
  notWorkingHours: NotWorkingHour[];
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

  const { count, rows: notWorkingHours } = await NotWorkingHour.findAndCountAll({
    where: whereCondition,
    limit,
    offset,
    order: [["createdAt", "ASC"]],
  });

  const hasMore = count > offset + notWorkingHours.length;

  return {
    notWorkingHours,
    count,
    hasMore
  };
};

export default ListService;
