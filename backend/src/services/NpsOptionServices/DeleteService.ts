import AppError from "../../errors/AppError";
import NpsOption from "../../models/NpsOption";
import NpsResult from "../../models/NpsResult";
import NpsSurvey from "../../models/NpsSurvey";

const DeleteService = async (id: string | number): Promise<void> => {
  const npsOption = await NpsOption.findOne({
    where: { id }
  });
  console.log(npsOption.npsSurveyId)
  console.log("BLA",JSON.stringify(npsOption, null ,2))
  const npsResults = await NpsResult.findOne({
    where: {
      npsSurveyId: npsOption.npsSurveyId
    }
  })

  console.log("BLe",JSON.stringify(npsResults, null ,2))

  if (npsResults) {
    throw new AppError("Você não pode excluir uma nota porque já existem relatórios que a contem  ")
  }



  await npsOption.destroy();
};

export default DeleteService;
