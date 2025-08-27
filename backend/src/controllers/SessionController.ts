import { Request, Response } from "express";
import AppError from "../errors/AppError";
import AuthUserService from "../services/UserServices/AuthUserService";
import { SendRefreshToken } from "../helpers/SendRefreshToken";
import { RefreshTokenService } from "../services/AuthServices/RefreshTokenService";
import UpdateUserNoQueue from "../services/UserServices/UpdateUserNoQueueService";
import ShowUserService from "../services/UserServices/ShowUserService";

export const store = async (req: Request, res: Response): Promise<Response> => {
  const { email, password } = req.body;
  const { token, serializedUser, refreshToken } = await AuthUserService({
    email,
    password
  });

  SendRefreshToken(res, refreshToken);
  return res.status(200).json({
    token,
    user: serializedUser
  });
};

export const getDateTimeServer =async (req: Request, res: Response) => {
  const serverTimestamp = new Date().getTime()
  return res.status(200).json({serverTimestamp})
}

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const token: string = req.cookies.jrt;

  if (!token) {
    throw new AppError("ERR_SESSION_EXPIRED", 401);
  }

  const { user, newToken, refreshToken } = await RefreshTokenService(
    res,
    token
  );
  SendRefreshToken(res, refreshToken);
  return res.json({ token: newToken, user });
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const userId = req.user.id;
  const user = await ShowUserService(userId);
  await UpdateUserNoQueue({userData:{tokenVersion:0, lastPresence: new Date()}, user})
  res.clearCookie("jrt");
  return res.send();
};

