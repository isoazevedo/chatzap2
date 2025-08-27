import Queue from "../models/Queue";
import User from "../models/User";
import Whatsapp from "../models/Whatsapp";

interface SerializedUser {
  id: number;
  name: string;
  email: string;
  profile: string;
  queues: Queue[];
  allowNoQueue: number;
  allowViewCloseTickets?: string;
  classificationPermission?: string;
  allowTicketExport?: number;
  enableGreeting?: number;
  enableTransfer?: number;
  enableFarewell?: number;
  allowViewPendingTickets?: number;
  allowEnableGreeting?: number;
  lastPresence?: Date;
  userStatus?: string; 
  allowSignature?: boolean;
  enableSignature?: boolean;
  whatsappId?: number;
  whatsapp?: Whatsapp;
}

export const SerializeUser = (user: User): SerializedUser => {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    profile: user.profile,
    queues: user.queues,
    allowViewCloseTickets: user.allowViewCloseTickets,
    allowNoQueue: user.allowNoQueue,
    classificationPermission: user.classificationPermission ,
    allowTicketExport: user.allowTicketExport,
    enableGreeting: user.enableGreeting,
    enableTransfer: user.enableTransfer,
    enableFarewell: user.enableFarewell,
    allowViewPendingTickets: user.allowViewPendingTickets,
    allowEnableGreeting: user.allowEnableGreeting,
    lastPresence: user.lastPresence,
    userStatus: user.userStatus,
    allowSignature: user.allowSignature,
    enableSignature: user.enableSignature,
    whatsappId: user.whatsappId,
    whatsapp: user.whatsapp
  };
};
