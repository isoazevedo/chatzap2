import { Request, Response } from "express";
import AppError from "../errors/AppError";
import ListService from "../services/NotWorkingHourServices/ListService";
import CreateService from "../services/NotWorkingHourServices/CreateService";
import ShowService from "../services/NotWorkingHourServices/ShowService";
import UpdateService from "../services/NotWorkingHourServices/UpdateService";
import DeleteService from "../services/NotWorkingHourServices/DeleteService";

type IndexQuery = {
  searchParam: string;
  pageNumber: string;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { searchParam, pageNumber} = req.query as IndexQuery;

  const {expedientId} = req.params

  const { notWorkingHours, count, hasMore } = await ListService({
    expedientId,
    searchParam,
    pageNumber
  });

  return res.json({ notWorkingHours, count, hasMore });
};


export const store = async (req: Request, res: Response): Promise<Response> => {

  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
  const {
    type,
    message,
    description,
    endHour,
    startHour,
    expedientId
  } = req.body;

  const expedient = await CreateService({
    type,
    message,
    description,
    endHour,
    startHour,
    expedientId
  });
  return res.status(200).json(expedient);
};


export const show = async (req: Request, res: Response): Promise<Response> => {
  const { notWorkingHourId } = req.params;
  const data = await ShowService(notWorkingHourId);
  return res.status(200).json(data);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const { notWorkingHourId } = req.params;
  const notWorkingHourData = req.body;
  const notWorkingHour = await UpdateService({ notWorkingHourData, notWorkingHourId });
  return res.status(200).json(notWorkingHour);
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { notWorkingHourId } = req.params;

  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  await DeleteService(notWorkingHourId);
  return res.status(200).json();
};
