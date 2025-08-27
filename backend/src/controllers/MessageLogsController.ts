
import { Request, Response } from "express";
import { deleteDbMessageLogExists } from "../prisma/managerDbMessageLogs";




export const remove = async (req: Request, res: Response): Promise<Response> => {

  console.log("Rota de delete acionada")

  deleteDbMessageLogExists()



  return res.status(200).json({ message: "Session disconnected." });
};


