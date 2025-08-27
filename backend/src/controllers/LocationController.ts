import { Request, Response } from "express";
import { createLocation, getLocation, updateLocation, deleteLocation, listLocations } from "../services/Location";


type IndexQuery = {
  searchParam: string;
  pageNumber: string;
};

export const create = async (req: Request, res: Response): Promise<Response> => {
  const { name, latitude, longitude } = req.body;
  const location = await createLocation(name, latitude, longitude);
  return res.status(201).json(location);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const { id } = req.params;
  const location = await getLocation(Number(id));
  return res.status(200).json(location);
};
export const list = async (req: Request, res: Response): Promise<Response> => {
  const { searchParam, pageNumber } = req.query as IndexQuery;


  const {locations, count, hasMore} = await listLocations({searchParam, pageNumber});
  return res.status(200).json({locations, count, hasMore});
};

export const update = async (req: Request, res: Response): Promise<Response> => {
  const { id } = req.params;
  const { name, latitude, longitude } = req.body;
  const location = await updateLocation(Number(id), name, latitude, longitude);
  return res.status(200).json(location);
};

export const remove = async (req: Request, res: Response): Promise<Response> => {
  const { id } = req.params;
  await deleteLocation(Number(id));
  return res.status(204).send();
};