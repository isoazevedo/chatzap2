import AppError from "../../errors/AppError";
import NpsOption from "../../models/NpsOption";
import NpsSurvey from "../../models/NpsSurvey";

const ShowNpsService = async (id: string | number) => {
  //console.log("id>>>>>>>>>>>", id)
  const npsSurvey = await NpsSurvey.findByPk(id);

  if (!npsSurvey) {
    throw new AppError("ERR_NO_USER_FOUND", 404);
  }

  const npsOptions = await NpsOption.findAll({
    where: {
      npsSurveyId: id
    },
    order: [["order", "ASC"]]
  })

  let npsOptionsMessage = ""

  for (const npsOption of npsOptions) {
    npsOptionsMessage += `\n*${npsOption.command}* - ${npsOption.description}`
  }

  return { npsSurvey, npsOptions, npsOptionsMessage };
};

export default ShowNpsService;
