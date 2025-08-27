import { Sequelize, Op } from "sequelize";
import NpsSurvey from "../../models/NpsSurvey";

interface Request {
  searchParam?: string;
  pageNumber?: string | number;

}

interface Response {
  npsSurveys: NpsSurvey[];
  count: number;
  hasMore: boolean;
}

const ListNpsService = async ({
  searchParam = "",
  pageNumber = "1",
 
}: Request): Promise<Response> => {

  let whereCondition = {}
  if(searchParam === "reportModal"){
    whereCondition = {

    };

  }else{
    whereCondition = {
      isDeleted:false,
      [Op.or]: [
        {
          "$NpsSurvey.name$": Sequelize.where(
            Sequelize.fn("LOWER", Sequelize.col("NpsSurvey.name")),
            "LIKE",
            `%${searchParam.toLowerCase()}%`
          )
        },
        { }
      ]
    };

  }


  const limit = 20;
  const offset = limit * (+pageNumber - 1);

  const { count, rows: npsSurveys } = await NpsSurvey.findAndCountAll({
    where: whereCondition,
    limit,
    offset,
    order: [["name", "ASC"]],
  });

  const hasMore = count > offset + npsSurveys.length;

  return {
    npsSurveys,
    count,
    hasMore
  };
};

export default ListNpsService;
