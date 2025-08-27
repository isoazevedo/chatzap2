import * as Yup from "yup";

import AppError from "../../errors/AppError";
import Schedule from "../../models/Schedule";

interface Request {
  body: string;
  sendAt: string;
  contactId: number | string;
  userId?: number | string;
  queueId?: number | string;
  ticketStatus?:string;
}

const CreateService = async ({
  body,
  sendAt,
  contactId,
  userId,
  queueId,
  ticketStatus
}: Request): Promise<Schedule> => {
  const schema = Yup.object().shape({
    body: Yup.string().required().min(5),
    sendAt: Yup.string().required()
  });

  try {
    await schema.validate({ body, sendAt });
  } catch (err: any) {
    throw new AppError(err.message);
  }

  console.log("Create Schedule ",  ticketStatus)
  const schedule = await Schedule.create(
    {
      body,
      sendAt,
      contactId,
      userId,
      status: 'PENDENTE',
      queueId,
      ticketStatus
    }
  );

  await schedule.reload();

  return schedule;
};

export default CreateService;
