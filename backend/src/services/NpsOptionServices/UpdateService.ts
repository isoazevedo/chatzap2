import * as Yup from "yup";
import AppError from "../../errors/AppError";
import ShowService from "./ShowService";

interface NpsSurveyData {
  command: string;
  description: string;
  order: number;
  npsSurveyId:number;
}

interface Request {
  npsOptionData: NpsSurveyData;
  npsOptionId: string | number;
}

const UpdateService = async ({
  npsOptionData,
  npsOptionId
}: Request) => {
  const npsOption = await ShowService(npsOptionId);

  const schema = Yup.object().shape({
    description: Yup.string().min(2),
  });

  const {
    order,
    description,
    command,
    npsSurveyId
  } = npsOptionData;

  try {
    await schema.validate({ description });
  } catch (err: any) {
    throw new AppError(err.message);
  }

  await npsOption.update({
    order,
    description,
    command,
    npsSurveyId
  });


  return npsOption;
};

export default UpdateService;
