import { Request, Response } from "express";
import AppError from "../errors/AppError";
import { Documents } from "../services/ApiServices/Documents";
import { ApiSendMessage } from "../services/ApiServices/ApiSendMessageService";
import { ShowApiTokenService } from "../services/ApiTokenService/ShowService";

export const documents = async (req: Request, res: Response) => {
  try {
    const doc = await Documents();
    return res.status(200).json(doc);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { body, name, number: rawNumber } = req.body;
    const medias = req.files as Express.Multer.File[];
    const authHeader = req.headers.authorization?.replace('Bearer ', '');
    console.log('body', body)
    console.log('name', name)
    console.log('number', rawNumber)
    console.log('medias', medias)
    console.log('authHeader', authHeader)

    if (!authHeader) {
      throw new AppError("ERR_MISSING_AUTH_HEADER", 401);
    }

    if (!medias?.length) {
      if (!body) {
        throw new AppError("ERR_INVALID_BODY_FOUND", 400);
      }
    }

    const number = rawNumber.replace(/\D/g, ''); // Remove todos os caracteres não numéricos

    if (!number || !/^\d{10,13}$/.test(number)) {
      throw new AppError("ERR_INVALID_NUMBER_FOUND", 400);
    }

    const apiToken = await ShowApiTokenService(authHeader);
    console.log('apiToken', apiToken)
    if (!apiToken) {
      throw new AppError("ERR_INVALID_TOKEN_FOUND", 401);
    }

    if (apiToken.whatsapp.status !== "CONNECTED") {
      throw new AppError("ERR_WHATSAPP_DISCONNECTED", 503);
    }

    if (apiToken.typeToken === "sendMessage") {
      const apiResponse = await ApiSendMessage({ apiToken, body, name, number, medias });
      return res.status(200).json(apiResponse);
    } else {
      throw new AppError("ERR_INVALID_TOKEN_TYPE_FOUND", 400);
    }
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ error: error.message });
    }

    return res.status(500).json({ error: error.message });

  }
};