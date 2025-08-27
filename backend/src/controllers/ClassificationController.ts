import { Request, Response } from "express";
import AppError from "../errors/AppError";
import CreateService from "../services/ClassificationServices/CreateService";
import ListCategoryClsService from "../services/ClassificationServices/ListService"
import UpdateCategoryClService from "../services/ClassificationServices/UpdateService";
import ShowCategoryClService from "../services/ClassificationServices/ShowService";
import DeleteCategoryClService from "../services/ClassificationServices/DeleteService";

type IndexQuery = {
  searchParam: string;
  pageNumber: string;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { searchParam, pageNumber } = req.query as IndexQuery;

  const { classifications, count, hasMore } = await ListCategoryClsService({
    searchParam,
    pageNumber
  });

  return res.json({ classifications, count, hasMore });
};


export const store = async (req: Request, res: Response): Promise<Response> => {
  const { description, categoryClId, subCategoryClId, ticketId } = req.body;

  const classification = await CreateService({
    description, categoryClId, subCategoryClId, ticketId 
  });



  return res.status(200).json(classification);
};



export const show = async (req: Request, res: Response): Promise<Response> => {
  const { categoryClId } = req.params;
  //console.log(req)
  const categoryClassification = await ShowCategoryClService(categoryClId);

  return res.status(200).json(categoryClassification);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const { categoryClId } = req.params;
  const categoryClData = req.body;

  const categoryCl = await UpdateCategoryClService({ categoryClData, categoryClId });



  return res.status(200).json(categoryCl);
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { categoryClId } = req.params;

  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  await DeleteCategoryClService(categoryClId);



  return res.status(200).json({ message: "CategoryCl deleted" });
};
