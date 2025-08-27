import AppError from "../../errors/AppError";
import NpsSurvey from "../../models/NpsSurvey";

const ShowService = async (id: string | number): Promise<NpsSurvey> => {
//console.log("id>>>>>>>>>>>", id)
  const npsSurvey = await NpsSurvey.findByPk(id);

  if (!npsSurvey) {
    throw new AppError("ERR_NO_USER_FOUND", 404);
  }

  return npsSurvey;
};

export default ShowService;
