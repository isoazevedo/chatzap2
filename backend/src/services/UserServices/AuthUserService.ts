import User from "../../models/User";
import AppError from "../../errors/AppError";
import {
  createAccessToken,
  createRefreshToken
} from "../../helpers/CreateTokens";
import { SerializeUser } from "../../helpers/SerializeUser";
import Queue from "../../models/Queue";
import { getIO } from "../../libs/socket";
import ShowUserService from "./ShowUserService";
import Whatsapp from "../../models/Whatsapp";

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
}

interface Request {
  email: string;
  password: string;
}

interface Response {
  serializedUser: SerializedUser;
  token: string;
  refreshToken: string;
}

const AuthUserService = async ({
  email,
  password
}: Request): Promise<Response> => {
  const user = await User.findOne({
    where: { email },
    include: ["queues", {model: Whatsapp, as: "whatsapp", attributes: ["id", "name"]}]
  });

  if (!user) {
    throw new AppError("ERR_INVALID_CREDENTIALS", 401);
  }

  if (!(await user.checkPassword(password))) {
    throw new AppError("ERR_INVALID_CREDENTIALS", 401);
  }
  const tokenVersion = user.tokenVersion+1

  await user.update({tokenVersion})
  const io = getIO();
  io.emit(`userLoginController`, {
    userId:user.id,
    message:"Sua seção foi acessada por outro dispositivo"
  });

  await user.reload()
  const rUser = await ShowUserService(user.id)
  io.emit("user", {
    action: "update",
    user: rUser
  })
  const token = createAccessToken(user, tokenVersion);
  const refreshToken = createRefreshToken(user, tokenVersion);
  const serializedUser = SerializeUser(user);

  return {
    serializedUser,
    token,
    refreshToken
  };
};

export default AuthUserService;
