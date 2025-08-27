
import NpsOption from "../../models/NpsOption";

interface Request {
  order: number;
  description: string;
  command: string;
  npsSurveyId: number;
}

const CreateService = async (    {
  order,
  description,
  command,
  npsSurveyId
}: Request) => {


  const npsSurvey = await NpsOption.create(
    {
      order,
      description,
      command,
      npsSurveyId
    }
  );
  npsSurvey.reload()
  return npsSurvey;
};

export default CreateService;
