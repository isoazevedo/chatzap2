import * as Yup from "yup";
import AppError from "../../errors/AppError";
import NpsSurvey from "../../models/NpsSurvey";

interface Request {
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

const CreateService = async (    {
  name,
  description,
  msgReqParticipation,
  msgUnreportedClosed,
  msgThankNotParticipation,
  msgThankParticipation,
  msgReqPoints,
  msgReqComments,
  timeEndOfNotResponse
}: Request) => {
  const schema = Yup.object().shape({
    name: Yup
      .string()
      .required()
      .min(2)
      .test(
        "Check-Name",
        "An user with this name already exists.",
        async value => {
          if (!value) return false;
          const emailExists = await NpsSurvey.findOne({
            where: { name: value }
          });
          return !emailExists;
        }
      ),
  });

  try {
    await schema.validate({ name });
  } catch (err: any) {
    throw new AppError(err.message);
  }

  const npsSurvey = await NpsSurvey.create(
    {
      name,
      description,
      msgReqParticipation,
      msgUnreportedClosed,
      msgThankNotParticipation,
      msgThankParticipation,
      msgReqPoints,
      msgReqComments,
      timeEndOfNotResponse
    }
  );
  npsSurvey.reload()


  return npsSurvey;
};






export default CreateService;
