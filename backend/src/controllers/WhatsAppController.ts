import { Request, Response } from "express";
import { getIO } from "../libs/socket";
import { StartWhatsAppSession } from "../services/WhatsappService/StartWhatsAppSession";
import CreateWhatsAppService from "../services/WhatsappService/CreateWhatsAppService";
import DeleteWhatsAppService from "../services/WhatsappService/DeleteWhatsAppService";
import ListWhatsAppsService from "../services/WhatsappService/ListWhatsAppsService";
import ShowWhatsAppService from "../services/WhatsappService/ShowWhatsAppService";
import UpdateWhatsAppService from "../services/WhatsappService/UpdateWhatsAppService";
import ListSettingsService from "../services/SettingServices/ListSettingsService";
import Whatsapp from "../models/Whatsapp";
import AppError from "../errors/AppError";
import GetDefaultWhatsApp from "../helpers/GetDefaultWhatsApp";

interface WhatsappData {
  name: string;
  queueIds: number[];
  greetingMessage?: string;
  status?: string;
  isDefault?: boolean;
  token?: string;
  farewellMessage?: string;
  lib?: string;
  messageOnErrorsBot?: string;
  actionNoQueue?: string;
  actionMessageNoQueue?: string;
  timeNoQueue?: number;
  timeNoQueueQueueId?: number;
  countErrorsBot?: number;
  webhookUrl?: string;
  countMaxMsgReturnWebhook?: number;
  webhookLimitMinutes?: number;
  webhookLimitHours?: number;
}

export const index = async (req: Request, res: Response): Promise<Response> => {
  const whatsapps = await ListWhatsAppsService();

  return res.status(200).json(whatsapps);
};


export const defaultWhatsapp = async (req: Request, res: Response): Promise<Response> => {
  const whatsapp = await GetDefaultWhatsApp();

  return res.status(200).json(whatsapp);
};


export const store = async (req: Request, res: Response): Promise<Response> => {
  let {
    name,
    status,
    isDefault,
    greetingMessage,
    queueIds,
    token,
    farewellMessage,
    lib,
    messageOnErrorsBot,
    actionNoQueue,
    actionMessageNoQueue,
    timeNoQueue,
    timeNoQueueQueueId,
    countErrorsBot,
    webhookUrl,
    countMaxMsgReturnWebhook,
    webhookLimitMinutes,
    webhookLimitHours,

  }: WhatsappData = req.body;

  const settings = await ListSettingsService()
  const numberWhatsapps = await Whatsapp.count()
  if (settings.limitWhatsapps <= numberWhatsapps) {
    throw new AppError("ERR_USER_CREATION_LIMITED", 403);
  }


  timeNoQueueQueueId === -1 ? timeNoQueueQueueId = null : timeNoQueueQueueId

  

  const { whatsapp, oldDefaultWhatsapp } = await CreateWhatsAppService({
    name,
    status,
    isDefault,
    greetingMessage,
    queueIds,
    token,
    farewellMessage,
    lib,
    messageOnErrorsBot,
    actionNoQueue,
    actionMessageNoQueue,
    timeNoQueue,
    timeNoQueueQueueId,
    countErrorsBot,
    webhookUrl,
    countMaxMsgReturnWebhook,
    webhookLimitMinutes,
    webhookLimitHours,
  });

  StartWhatsAppSession(whatsapp);

  const io = getIO();
  io.emit("whatsapp", {
    action: "update",
    whatsapp
  });

  if (oldDefaultWhatsapp) {
    io.emit("whatsapp", {
      action: "update",
      whatsapp: oldDefaultWhatsapp
    });
  }

  return res.status(200).json(whatsapp);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const { whatsappId } = req.params;
  const whatsapp = await ShowWhatsAppService(whatsappId);
  return res.status(200).json(whatsapp);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { whatsappId } = req.params;
  const whatsappData = req.body;

  const { whatsapp, oldDefaultWhatsapp } = await UpdateWhatsAppService({
    whatsappData,
    whatsappId
  });

  //StartWhatsAppSession(whatsapp);

  const io = getIO();
  io.emit("whatsapp", {
    action: "update",
    whatsapp
  });

  if (oldDefaultWhatsapp) {
    io.emit("whatsapp", {
      action: "update",
      whatsapp: oldDefaultWhatsapp
    });
  }

  return res.status(200).json(whatsapp);
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { whatsappId } = req.params;

  await DeleteWhatsAppService(whatsappId);

  const io = getIO();
  io.emit("whatsapp", {
    action: "delete",
    whatsappId: +whatsappId
  });

  return res.status(200).json({ message: "Whatsapp deleted." });
};
