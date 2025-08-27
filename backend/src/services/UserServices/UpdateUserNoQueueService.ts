import moment from "moment";
import { logger } from "../../utils/logger";
import { getIO } from "../../libs/socket";
import User from "../../models/User";
import Whatsapp from "../../models/Whatsapp";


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
  whatsapp?: Whatsapp;
}

interface Request {
  userData: UserData;
  user:User;
}

interface Response {
  id: number;
  name: string;
  email: string;
  profile: string;
}

const UpdateUserNoQueue = async ({
  userData,
  user,
  
}: Request): Promise<Response | undefined> => {

  const start = new Date().getTime()
  let { 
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
    tokenVersion,
    enableSignature,
    allowSignature,
    whatsappId,
    whatsapp
     } = userData;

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
    tokenVersion,
    enableSignature,
    allowSignature,
    whatsappId,
    whatsapp
  });

  await user.reload();
  const serializedUser = {
    name: user.name,
    id: user.id,
    email: user.email,
    profile: user.profile,
    allowNoQueue:user.allowNoQueue,
    allowMultipleTickets:user.allowMultipleTickets,
    allowViewCloseTickets:user.allowViewCloseTickets,
    classificationPermission: user.classificationPermission,
    npsSurveyId:user.npsSurveyId,
    allowTicketExport: user.allowTicketExport,
    enableGreeting: user.enableGreeting,
    //queues: user.queues,
    npsSurvey: user.npsSurvey,
    allowViewPendingTickets: user.allowViewPendingTickets,
    allowEnableGreeting: user.allowEnableGreeting,
    enableTransfer: user.enableTransfer,
    enableFarewell: user.enableFarewell,
    lastPresence: user.lastPresence,
    userStatus:user.userStatus,
    tokenVersion:user.tokenVersion,
    enableSignature:user.enableSignature,
    allowSignature:user.allowSignature,
    whatsappId:user.whatsappId,
    whatsapp:user.whatsapp
  };

  const end = new Date().getTime()
  logger.info(`O Usuario ${user.name} confirmou presenca as ${moment().format("DD/MM/YY HH:mm:ss")}`)
  logger.info(`O tempo de processamento da funcao foi ${end -start} ms`)


  const io = getIO();
  io.emit("user", {
    func:"UpdateUserNoQueue",
    action: "update",
    user: serializedUser
  });


  return serializedUser;
};

export default UpdateUserNoQueue;
