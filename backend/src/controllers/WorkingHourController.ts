import { Request, Response } from "express";
import AppError from "../errors/AppError";
import ListService from "../services/WorkingHourServices/ListService";
import CreateService from "../services/WorkingHourServices/WorkingHourServices";
import ShowService from "../services/WorkingHourServices/ShowService";
import UpdateService from "../services/WorkingHourServices/UpdateService";
import DeleteService from "../services/WorkingHourServices/DeleteService";

type IndexQuery = {
  searchParam: string;
  pageNumber: string;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { searchParam, pageNumber} = req.query as IndexQuery;

  const {expedientId} = req.params

  const { workingHours, count, hasMore } = await ListService({
    expedientId,
    searchParam,
    pageNumber
  });

  return res.json({ workingHours, count, hasMore });
};


export const store = async (req: Request, res: Response): Promise<Response> => {

  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
  const {
    type,
    description,
    endHour,
    startHour,
    expedientId
  } = req.body;

  const expedient = await CreateService({
    type,
    description,
    endHour,
    startHour,
    expedientId
  });
  return res.status(200).json(expedient);
};


export const show = async (req: Request, res: Response): Promise<Response> => {
  const { workingHourId } = req.params;
  const data = await ShowService(workingHourId);
  return res.status(200).json(data);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const { workingHourId } = req.params;
  const workingHourData = req.body;
  const workingHour = await UpdateService({ workingHourData, workingHourId });
  return res.status(200).json(workingHour);
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { workingHourId } = req.params;

  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  await DeleteService(workingHourId);
  return res.status(200).json();
};
