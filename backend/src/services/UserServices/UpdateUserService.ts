import * as Yup from "yup";

import AppError from "../../errors/AppError";
import ShowUserService from "./ShowUserService";
import { getIO } from "../../libs/socket";

interface UserData {
  email?: string;
  password?: string;
  name?: string;
  profile?: string;
  queueIds?: number[];
  allowNoQueue?: number;
  npsSurveyId?: number;
  allowViewCloseTickets?: string;
  classificationPermission?: string;
  allowTicketExport?: number;
  enableGreeting?: number;
  enableTransfer?: number;
  enableFarewell?: number;
  allowViewPendingTickets?: number;
  allowEnableGreeting?: number;
  lastPresence?: Date;
  tokenVersion?: number;
  enableSignature?: boolean;
  allowSignature?: boolean;
  whatsappId?: number;
}

interface Request {
  userData: UserData;
  userId: string | number;
}

interface Response {
  id: number;
  name: string;
  email: string;
  profile: string;
}

const UpdateUserService = async ({
  userData,
  userId,
}: Request): Promise<Response | undefined> => {
  const user = await ShowUserService(userId);

  


  const schema = Yup.object().shape({
    name: Yup.string().min(2),
    email: Yup.string().email(),
    profile: Yup.string(),
    password: Yup.string()
  });

  let { email, password, profile, name, queueIds = [], allowNoQueue,
    classificationPermission, allowViewCloseTickets, npsSurveyId, allowTicketExport,
    enableGreeting,
    enableTransfer,
    enableFarewell,
    allowViewPendingTickets,
    allowEnableGreeting,
    lastPresence,
    tokenVersion, enableSignature, allowSignature, whatsappId } = userData;



  npsSurveyId === -1 ? npsSurveyId = null : npsSurveyId
  try {
    await schema.validate({ email, password, profile, name, allowNoQueue, allowViewCloseTickets });
  } catch (err: any) {
    throw new AppError(err.message);
  }
 let tokenV = 0
  if(user.classificationPermission === userData.classificationPermission){
    tokenV = tokenVersion
  }else{
/*     const io = getIO();
    io.emit(`userLoginController`, {
      userId:user.id,
      message:"Alterada configuração de usuária será necessário fazer login novamente"
    }); */
  }

  await user.update({
    email,
    password,
    profile,
    name,
    allowNoQueue,
    classificationPermission,
    allowViewCloseTickets,
    npsSurveyId,
    allowTicketExport,
    enableGreeting,
    enableTransfer,
    enableFarewell,
    allowViewPendingTickets,
    allowEnableGreeting,
    lastPresence,
    tokenVersion:tokenV,
    enableSignature,
    allowSignature,
    whatsappId
  });

  await user.$set("queues", queueIds);

  await user.reload();

  const serializedUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    profile: user.profile,
    queues: user.queues,
    npsSurvey: user.npsSurvey,
    allowTicketExport: user.allowTicketExport,
    enableGreeting: user.enableGreeting,
    enableTransfer: user.enableTransfer,
    enableFarewell: user.enableFarewell,
    allowViewPendingTickets: user.allowViewPendingTickets,
    allowEnableGreeting: user.allowEnableGreeting,
    lastPresence: user.lastPresence,
    tokenVersion:user.tokenVersion,
    userStatus:user.userStatus,
    allowViewCloseTickets:user.allowViewCloseTickets,
    enableSignature:user.enableSignature,
    allowSignature:user.allowSignature,
    whatsappId:user.whatsappId
  };

  return serializedUser;
};

export default UpdateUserService;
