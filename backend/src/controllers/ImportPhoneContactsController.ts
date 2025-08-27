import { Request, Response } from "express";
import ImportContactsServiceBaileys from "../services/BaileysServices/WbotServices/ImportContactsService";

export const store = async (req: Request, res: Response): Promise<Response> => {
    await ImportContactsServiceBaileys();
  return res.status(200).json({ message: "contacts imported" });
};
