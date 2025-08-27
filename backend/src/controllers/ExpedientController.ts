import { Request, Response } from "express";
import AppError from "../errors/AppError";
import ListService from "../services/ExpedientServices/ListService";
import CreateService from "../services/ExpedientServices/CreateService";
import CreateWorkingHourService from "../services/WorkingHourServices/WorkingHourServices";
import ShowService from "../services/ExpedientServices/ShowService";
import UpdateService from "../services/ExpedientServices/UpdateService";
import DeleteService from "../services/ExpedientServices/DeleteService";

type IndexQuery = {
  searchParam: string;
  pageNumber: string;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { searchParam, pageNumber } = req.query as IndexQuery;

  const { expedients, count, hasMore } = await ListService({
    searchParam,
    pageNumber
  });

  return res.json({ expedients, count, hasMore });
};


export const store = async (req: Request, res: Response): Promise<Response> => {

  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
  const {
    name,
    message,
  } = req.body;

  const expedient = await CreateService({
    name,
    message,
  });
  return res.status(200).json(expedient);
};

export const storeHigh = async (req: Request, res: Response): Promise<Response> => {

  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const name = `default-${new Date().getTime()}`
  const message = "Nossos horários de atendimento, são de segunda a sexta-feira, das 7 às 19 horas, e aos sábados, das 7 às 13 horas. A Clínica , Agradece o seu contato."

  const expedient = await CreateService({
    name,
    message,

  });

  const workingHours = [
    {type:"weekly", description:"",startHour:"1970-01-05T07:00", endHour:"1970-01-05T19:00", expedientId:expedient.id},
    {type:"weekly", description:"",startHour:"1970-01-06T07:00", endHour:"1970-01-06T19:00", expedientId:expedient.id},
    {type:"weekly", description:"",startHour:"1970-01-07T07:00", endHour:"1970-01-07T19:00", expedientId:expedient.id},
    {type:"weekly", description:"",startHour:"1970-01-08T07:00", endHour:"1970-01-08T19:00", expedientId:expedient.id},
    {type:"weekly", description:"",startHour:"1970-01-09T07:00", endHour:"1970-01-09T19:00", expedientId:expedient.id},
    {type:"weekly", description:"",startHour:"1970-01-10T07:00", endHour:"1970-01-10T13:00", expedientId:expedient.id},
  ]


   const createOptions = async () => {
    for await(const workingHour of workingHours){
      const {    
        type,
        description,
        endHour,
        startHour,
        expedientId} = workingHour

      await CreateWorkingHourService(
        {    
        type,
        description,
        endHour:new Date(endHour),
        startHour:new Date(startHour),
        expedientId})
    }
  }
  await createOptions() 
  return res.status(200).json(expedient);
};


export const show = async (req: Request, res: Response): Promise<Response> => {
  const { expedientId } = req.params;
  const data = await ShowService(expedientId);
  return res.status(200).json(data);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const { expedientId } = req.params;
  const expedientData = req.body;
  const expedient = await UpdateService({ expedientData, expedientId });
  return res.status(200).json(expedient);
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { expedientId } = req.params;

  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  await DeleteService(expedientId);
  return res.status(200).json({ message: "CategoryCl deleted" });
};
