import * as Yup from "yup";
import AppError from "../../errors/AppError";
import ShowService from "./ShowService";

interface NpsSurveyData {
  name: string;
  description: string;
  msgReqParticipation: string;
  msgUnreportedClosed: string;
  msgThankNotParticipation: string;
  msgThankParticipation: string;
  msgReqPoints: string;
  msgReqComments: string;
  timeEndOfNotResponse: number;
}

interface Request {
  npsSurveyData: NpsSurveyData;
  npsSurveyId: string | number;
}

const UpdateService = async ({
  npsSurveyData,
  npsSurveyId
}: Request) => {
  const npsSurvey = await ShowService(npsSurveyId);

  const schema = Yup.object().shape({
    name: Yup.string().min(2),
  });

  const {
    name,
    description,
    msgReqParticipation,
    msgUnreportedClosed,
    msgThankNotParticipation,
    msgThankParticipation,
    msgReqPoints,
    msgReqComments,
    timeEndOfNotResponse
  } = npsSurveyData;

  try {
    await schema.validate({ name });
  } catch (err: any) {
    throw new AppError(err.message);
  }

  await npsSurvey.update({
    name,
    description,
    msgReqParticipation,
    msgUnreportedClosed,
    msgThankNotParticipation,
    msgThankParticipation,
    msgReqPoints,
    msgReqComments,
    timeEndOfNotResponse
  });


  return npsSurvey;
};

export default UpdateService;
