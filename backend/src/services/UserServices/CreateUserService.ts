import * as Yup from "yup";

import AppError from "../../errors/AppError";

import User from "../../models/User";
import { SerializeUser } from "../../helpers/SerializeUser";

interface Request {
  email: string;
  password: string;
  name: string;
  queueIds?: number[];
  profile?: string;
  allowNoQueue?: number;
  allowTicketExport?: number;
  enableGreeting?: number;
  enableTransfer?: number;
  enableFarewell?: number;
  allowViewPendingTickets?: number;
  allowEnableGreeting?: number;
  npsSurveyId?: number;
  allowViewCloseTickets?: string;
  classificationPermission?: string;
  enableSignature?: boolean;
  allowSignature?: boolean;
  whatsappId?: number;
}

interface Response {
  email: string;
  name: string;
  id: number;
  profile: string;
}

let CreateUserService = async ({
  email,
  password,
  name,
  queueIds = [],
  profile = "admin",
  allowNoQueue,
  allowTicketExport,
  enableGreeting,
  enableTransfer,
  enableFarewell,
  allowViewPendingTickets,
  allowEnableGreeting,
  npsSurveyId,
  classificationPermission,
  allowViewCloseTickets,
  enableSignature, 
  allowSignature,
  whatsappId

}: Request): Promise<Response> => {
  const schema = Yup.object().shape({
    name: Yup.string().required().min(2),
    email: Yup.string()
      .email()
      .required()
      .test(
        "Check-email",
        "An user with this email already exists.",
        async value => {
          if (!value) return false;
          const emailExists = await User.findOne({
            where: { email: value }
          });
          return !emailExists;
        }
      ),
    password: Yup.string().required().min(5)
  });

  try {
    await schema.validate({ email, password, name });
  } catch (err: any) {
    throw new AppError(err.message);
  }
 
  npsSurveyId === -1 ? npsSurveyId = null : npsSurveyId

  const user = await User.create(
    {
      email,
      password,
      name,
      profile,
      allowNoQueue,
      allowTicketExport,
      enableGreeting,
      enableTransfer,
      enableFarewell,
      allowViewPendingTickets,
      allowEnableGreeting,
      npsSurveyId,
      classificationPermission,
      allowViewCloseTickets,
      enableSignature, 
      allowSignature,
      whatsappId
    },
    { include: ["queues"] }
  );

  await user.$set("queues", queueIds);

  await user.reload();

  const serializedUser = SerializeUser(user);

  return serializedUser;
};

export default CreateUserService;
