import { Request, Response } from "express";
import AppError from "../errors/AppError";
import ListService from "../services/NpsOptionServices/ListService";
import CreateService from "../services/NpsOptionServices/CreateService";
import ShowService from "../services/NpsOptionServices/ShowService";
import UpdateService from "../services/NpsOptionServices/UpdateService";
import DeleteService from "../services/NpsOptionServices/DeleteService";

type IndexQuery = {
  searchParam: string;
  pageNumber: string;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { searchParam, pageNumber } = req.query as IndexQuery;
  const { npsSurveyId} = req.params

  const { npsOptions, count, hasMore } = await ListService({
    npsSurveyId,
    searchParam,
    pageNumber
  });

  return res.json({ npsOptions, count, hasMore });
};


export const store = async (req: Request, res: Response): Promise<Response> => {

  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
  const {
    order,
    description,
    command,
    npsSurveyId
  } = req.body;

  const npsSurvey = await CreateService({
    order,
    description,
    command,
    npsSurveyId
  });
  return res.status(200).json(npsSurvey);
};


export const show = async (req: Request, res: Response): Promise<Response> => {
  const { npsOptionId } = req.params;
  const data = await ShowService(npsOptionId);
  return res.status(200).json(data);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const { npsOptionId } = req.params;
  const npsOptionData = req.body;
  const npsOption = await UpdateService({ npsOptionData, npsOptionId });
  return res.status(200).json(npsOption);
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { npsOptionId } = req.params;

  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  await DeleteService(npsOptionId);
  return res.status(200).json({ message: "CategoryCl deleted" });
};
