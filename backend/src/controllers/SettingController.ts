import { Request, Response } from "express";
import AppError from "../errors/AppError";
import UpdateSettingService from "../services/SettingServices/UpdateSettingService";
import ListSettingsService from "../services/SettingServices/ListSettingsService";
import User from "../models/User";
import Whatsapp from "../models/Whatsapp";

export const index = async (req: Request, res: Response): Promise<Response> => {

  if (req.user.id != "1") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const setting = await ListSettingsService();

  const numberUsers = await User.count() - 1
  const numberWhatsapps = await Whatsapp.count()

  
  return res.status(200).json({setting, numberUsers , numberWhatsapps });
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  if (req.user.id != "1") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const { limitUsers, limitWhatsapps } = req.body;

  const setting = await UpdateSettingService({
    limitUsers, 
    limitWhatsapps
  });





  return res.status(200).json(setting);
};
