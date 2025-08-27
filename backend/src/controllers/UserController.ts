import { Request, Response } from "express";
import { getIO } from "../libs/socket";
import AppError from "../errors/AppError";
import CreateUserService from "../services/UserServices/CreateUserService";
import ListUsersService from "../services/UserServices/ListUsersService";
import ListAllUsersService from "../services/UserServices/ListAllUsersService";
import UpdateUserService from "../services/UserServices/UpdateUserService";
import ShowUserService from "../services/UserServices/ShowUserService";
import DeleteUserService from "../services/UserServices/DeleteUserService";
import ListSettingsService from "../services/SettingServices/ListSettingsService";
import User from "../models/User";
import ListOnlineUsersService from "../services/UserServices/ListOnlineUsersService";
import { disconnectUserService } from "../services/UserServices/disconnectUserService";

type IndexQuery = {
  searchParam: string;
  pageNumber: string;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { searchParam, pageNumber } = req.query as IndexQuery;

  const { users, count, hasMore } = await ListUsersService({
    searchParam,
    pageNumber
  });

  return res.json({ users, count, hasMore });
};

export const getOnlineUsers = async (req: Request, res: Response): Promise<Response> => {

  const users = await ListOnlineUsersService();

  return res.json(users);
};

export const list = async (req: Request, res: Response): Promise<Response> => {


  const { users } = await ListAllUsersService({
  });

  return res.json(users);
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const { email, password, name, profile, queueIds, allowNoQueue,
    classificationPermission, allowViewCloseTickets, npsSurveyId, allowTicketExport,
    enableGreeting,
    enableTransfer,
    enableFarewell,
    allowViewPendingTickets,
    allowEnableGreeting,
    enableSignature,
    allowSignature,
    whatsappId
  } = req.body;

  const settings = await ListSettingsService()

  const numberUsers = await User.count() - 1
  if (settings.limitUsers <= numberUsers) {
    throw new AppError("ERR_USER_CREATION_LIMITED", 403);
  }


  if (req.url === "/signup") {
    throw new AppError("ERR_USER_CREATION_DISABLED", 403);
  } else if (req.url !== "/signup" && req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const user = await CreateUserService({
    email,
    password,
    name,
    profile,
    queueIds,
    allowNoQueue,
    allowTicketExport,
    enableGreeting,
    enableTransfer,
    enableFarewell,
    allowViewPendingTickets,
    allowEnableGreeting,
    classificationPermission,
    allowViewCloseTickets,
    npsSurveyId,
    enableSignature,
    allowSignature,
    whatsappId

  });

  const io = getIO();
  io.emit("user", {
    action: "create",
    user
  });

  return res.status(200).json(user);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const { userId } = req.params;

  const user = await ShowUserService(userId);

  return res.status(200).json(user);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {

  const { userId } = req.params;
  const userData = req.body;

  const user = await UpdateUserService({ userData, userId });

  const io = getIO();
  io.emit("user", {
    action: "update",
    user
  });

  return res.status(200).json(user);
};

export const disconnect = async (
  req: Request,
  res: Response
): Promise<Response> => {

  const { userId } = req.params;


  const user = await disconnectUserService(userId);

  const io = getIO();
/*   io.emit("user", {
    action: "update",
    user
  }); */

  io.emit(`userLoginController`, {
    userId: user.id,
    message: "Sua sessão foi desconectada"
  });
  return res.status(200).json(user);
};


export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { userId } = req.params;

  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  await DeleteUserService(userId);

  const io = getIO();
  io.emit("user", {
    action: "delete",
    userId
  });

  return res.status(200).json({ message: "User deleted" });
};
