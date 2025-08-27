import { Request, Response } from "express";
import AppError from "../errors/AppError";
import ListService from "../services/NpsSurveyServices/ListService";
import CreateService from "../services/NpsSurveyServices/CreateService";
import CreateOptionService from "../services/NpsOptionServices/CreateService";
import ShowService from "../services/NpsSurveyServices/ShowService";
import UpdateService from "../services/NpsSurveyServices/UpdateService";
import DeleteService from "../services/NpsSurveyServices/DeleteService";

type IndexQuery = {
  searchParam: string;
  pageNumber: string;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { searchParam, pageNumber } = req.query as IndexQuery;

  const { npsSurveys, count, hasMore } = await ListService({
    searchParam,
    pageNumber,
  });

  return res.json({ npsSurveys, count, hasMore });
};


export const store = async (req: Request, res: Response): Promise<Response> => {

  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }
  const {
    name,
    description,
    msgReqParticipation,
    msgUnreportedClosed,
    msgThankNotParticipation,
    msgThankParticipation,
    msgReqPoints,
    msgReqComments,
    timeEndOfNotResponse
  } = req.body;


  const npsSurvey = await CreateService({
    name,
    description,
    msgReqParticipation,
    msgUnreportedClosed,
    msgThankNotParticipation,
    msgThankParticipation,
    msgReqPoints,
    msgReqComments,
    timeEndOfNotResponse
  });
  return res.status(200).json(npsSurvey);
};

export const storeHigh = async (req: Request, res: Response): Promise<Response> => {

  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const name = `default-${new Date().getTime()}`
  const description = "Pesquisa de satisfação padrão criada pelo sistema sem customizações, sinta-se livre para editar da forma que preferir"
  const msgReqParticipation = "Quero saber sua opinião!\n*O que você achou do meu atendimento* via WhatsApp?"
  const msgUnreportedClosed = "Agradecemos seu contato estamos encerrando o seu atendimento"
  const msgThankNotParticipation = "Agradecemos seu contato estamos encerrando o seu atendimento"
  const msgThankParticipation = "Agradecemos a sua avaliação, isto é muito importante para nós, melhorarmos cada vez mais o atendimento"
  const msgReqPoints = "Dê uma nota de 1 a 5, sendo:"
  const msgReqComments = "Gostaria de deixar algum comentário digite o comentário ou digite 0 para concluir"
  const timeEndOfNotResponse = 2

  const npsSurvey = await CreateService({
    name,
    description,
    msgReqParticipation,
    msgUnreportedClosed,
    msgThankNotParticipation,
    msgThankParticipation,
    msgReqPoints,
    msgReqComments,
    timeEndOfNotResponse
  });

  const npsOptionsData = [
    {order:1, command:"1" , description:"😞 Muito insatisfeito" },
    {order:2, command:"2" , description:"😕 Insatisfeito" },
    {order:3, command:"3" , description:"😐 Neutro" },
    {order:4, command:"4" , description:"😃 Satisfeito" },
    {order:5, command:"5" , description:"😄 Totalmente satisfeito" },
  ]
  const createOptions = async () => {
    for await(const npsOption of npsOptionsData){
      const {order , command , description} = npsOption
      const npsSurveyId = npsSurvey.id
      await CreateOptionService({order , command , description, npsSurveyId})
    }
  }
  await createOptions()
  return res.status(200).json(npsSurvey);
};
export const show = async (req: Request, res: Response): Promise<Response> => {
  const { npsSurveyId } = req.params;
  const data = await ShowService(npsSurveyId);
  return res.status(200).json(data);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  const { npsSurveyId } = req.params;
  const npsSurveyData = req.body;
  const npsSurvey = await UpdateService({ npsSurveyData, npsSurveyId });
  return res.status(200).json(npsSurvey);
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { npsSurveyId } = req.params;

  if (req.user.profile !== "admin") {
    throw new AppError("ERR_NO_PERMISSION", 403);
  }

  await DeleteService(npsSurveyId);
  return res.status(200).json({ message: "CategoryCl deleted" });
};
