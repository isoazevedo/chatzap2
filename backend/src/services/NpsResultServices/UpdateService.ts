import * as Yup from "yup";
import AppError from "../../errors/AppError";
import ShowService from "./ShowService";

interface NpsResultData {
  command?: string;
  status?: string;
  description?: string;
  comment?: string;
  ticketId: number;
  userId: number;
  contactId: number;
  queueId: number;
  classificationId: number;
}

interface Request {
  npsResultData: NpsResultData;
  npsResultId: string | number;
}

const UpdateService = async ({
  npsResultData,
  npsResultId
}: Request) => {
  const npsResult = await ShowService(npsResultId);

  const schema = Yup.object().shape({
    name: Yup.string().min(2),
  });

  const {
    command,
    status,
    description,
    comment,
    ticketId,
    userId,
    contactId,
    queueId,
    classificationId,
  } = npsResultData;

  try {
    await schema.validate({ name });
  } catch (err: any) {
    throw new AppError(err.message);
  }

  await npsResult.update({
    command,
    status,
    description,
    comment,
    ticketId,
    userId,
    contactId,
    queueId,
    classificationId,
  });


  return npsResult;
};

export default UpdateService;
