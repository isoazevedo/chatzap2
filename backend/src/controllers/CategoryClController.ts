import { Request, Response } from "express";
import AppError from "../errors/AppError";
import CreateCategoryClService from "../services/CategoryClServices/CreateCategoryClService";
import ListCategoryClsService from "../services/CategoryClServices/ListCategoryClsService";
import UpdateCategoryClService from "../services/CategoryClServices/UpdateCategoryClService";
import ShowCategoryClService from "../services/CategoryClServices/ShowCategoryClService";
import DeleteCategoryClService from "../services/CategoryClServices/DeleteCategoryClService";

type IndexQuery = {
  searchParam: string;
  pageNumber: string;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { searchParam, pageNumber } = req.query as IndexQuery;

  const { categoryClassifications, count, hasMore } = await ListCategoryClsService({
    searchParam,
    pageNumber
  });

  return res.json({ categoryClassifications, count, hasMore });
};


export const store = async (req: Request, res: Response): Promise<Response> => {
  const { name } = req.body;


  const user = await CreateCategoryClService({
    name
  });



  return res.status(200).json(user);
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
