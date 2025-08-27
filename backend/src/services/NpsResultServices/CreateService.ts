import NpsResult from "../../models/NpsResult";

interface Request {
  command?: string;
  status?:string;
  description?: string;
  comment?: string;
  ticketId: number;
  ticketNpsTempId: number;
  userId: number;
  contactId: number;
  queueId: number;
  npsSurveyId: number;
  classificationId?: number;
}

const CreateNpsService = async (    {
  command,
  status,
  description,
  comment,
  ticketId,
  userId,
  contactId,
  queueId,
  npsSurveyId,
  classificationId,
  ticketNpsTempId
}: Request) => {

  const npsResult = await NpsResult.upsert(
    {
      command,
      status,
      description,
      comment,
      ticketId,
      userId,
      contactId,
      queueId,
      npsSurveyId,
      classificationId,
      ticketNpsTempId
    }
  );

  return npsResult;
};






export default CreateNpsService;
