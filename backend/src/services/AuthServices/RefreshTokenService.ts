import { verify } from "jsonwebtoken";
import { Response as Res } from "express";
import User from "../../models/User";
import AppError from "../../errors/AppError";
import ShowUserService from "../UserServices/ShowUserService";
import authConfig from "../../config/auth";
import {
  createAccessToken,
  createRefreshToken
} from "../../helpers/CreateTokens";
import UpdateUserNoQueue from "../UserServices/UpdateUserNoQueueService";
interface RefreshTokenPayload {
  id: string;
  tokenVersion: number;
}

interface Response {
  user: User;
  newToken: string;
  refreshToken: string;
}

export const RefreshTokenService = async (
  res: Res,
  token: string
): Promise<Response> => {
  try {
    const decoded = verify(token, authConfig.refreshSecret);
    const { id, tokenVersion } = decoded as RefreshTokenPayload;
    const user = await ShowUserService(id);
    await UpdateUserNoQueue({ user, userData: { lastPresence: new Date() } })
    /*     if (user.tokenVersion !== tokenVersion) {
          res.clearCookie("jrt");
          throw new AppError("ERR_SESSION_EXPIRED", 401);
        } */
    const newToken = createAccessToken(user, tokenVersion);
    const refreshToken = createRefreshToken(user, tokenVersion);
    return { user, newToken, refreshToken };
  } catch (err) {
    res.clearCookie("jrt");
    throw new AppError("ERR_SESSION_EXPIRED", 401);
  }
};
