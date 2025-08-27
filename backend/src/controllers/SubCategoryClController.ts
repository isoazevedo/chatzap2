import { Request, Response } from "express";
import AppError from "../errors/AppError";
import CreateSubCategoryClService from "../services/SubCategoryClServices/CreateSubCategoryClService";
import ListSubCategoryClsService from "../services/SubCategoryClServices/ListSubCategoryClsService";
import UpdateSubCategoryClService from "../services/SubCategoryClServices/UpdateSubCategoryClService";
import ShowSubCategoryClService from "../services/SubCategoryClServices/ShowSubCategoryClService";
import DeleteSubCategoryClService from "../services/SubCategoryClServices/DeleteSubCategoryClService";

type IndexQuery = {
  searchParam: string;
  pageNumber: string;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { searchParam, pageNumber } = req.query as IndexQuery;

  const { subCategoryClassifications, count, hasMore } = await ListSubCategoryClsService({
    searchParam,
    pageNumber
  });

  return res.json({ subCategoryClassifications, count, hasMore });
};


export const store = async (req: Request, res: Response): Promise<Response> => {
  const { name } = req.body;


  const user = await CreateSubCategoryClService({
    name
  });



  return res.status(200).json(user);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const { subCategoryClId } = req.params;
//console.log(req)
  const categoryClassification = await ShowSubCategoryClService(subCategoryClId);

  return res.status(200).json(categoryClassification);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const { subCategoryClId } = req.params;
  const subCategoryClData = req.body;

  const categoryCl = await UpdateSubCategoryClService({ subCategoryClData, subCategoryClId });



  return res.status(200).json(categoryCl);
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { subCategoryClId } = req.params;

  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  await DeleteSubCategoryClService(subCategoryClId);



  return res.status(200).json({ message: "CategoryCl deleted" });
};
