import { Request, Response } from "express";
import AppError from "../errors/AppError";
import ListService from "../services/NpsResultServices/ListService";
import CreateService from "../services/NpsResultServices/CreateService";
import ShowService from "../services/NpsResultServices/ShowService";
import UpdateService from "../services/NpsResultServices/UpdateService";
import DeleteService from "../services/NpsResultServices/DeleteService";

type IndexQuery = {
  searchParam: string;
  pageNumber: string;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { searchParam, pageNumber } = req.query as IndexQuery;

  const { npsResults, count, hasMore } = await ListService({
    searchParam,
    pageNumber
  });

  return res.json({ npsResults, count, hasMore });
};


export const store = async (req: Request, res: Response): Promise<Response> => {

  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
  const {
    command,
    status,
    description,
    comment,
    ticketId,
    userId,
    contactId,
    queueId,
    npsSurveyId,
    classificationId,
    ticketNpsTempId
  } = req.body;


  const npsResult = await CreateService({
    command,
    status,
    description,
    comment,
    ticketId,
    userId,
    contactId,
    queueId,
    npsSurveyId,
    classificationId,
    ticketNpsTempId
  });
  return res.status(200).json(npsResult);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const { npsResultId } = req.params;
  const data = await ShowService(npsResultId);
  return res.status(200).json(data);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const { npsResultId } = req.params;
  const npsResultData = req.body;
  const npsResult = await UpdateService({ npsResultData, npsResultId });
  return res.status(200).json(npsResult);
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { npsResultId } = req.params;

  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  await DeleteService(npsResultId);
  return res.status(200).json({ message: "CategoryCl deleted" });
};
