import { Request, Response } from "express";
import { getIO } from "../libs/socket";
import { CreateService } from "../services/ApiTokenService/CreateService";
import ListService from "../services/ApiTokenService/ListService";
import UpdateService from "../services/ApiTokenService/UpdateService";
import DeleteService from "../services/ApiTokenService/DeleteService";
import { ShowApiTokenService } from "../services/ApiTokenService/ShowService";


type IndexQuery = {
  searchParam?: string;
  contactId?: number | string;
  pageNumber?: string | number;
  user?: any;
  status?: string;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const {pageNumber, searchParam } = req.query as IndexQuery;
  const { apiTokens, count, hasMore } = await ListService({
    searchParam,
    pageNumber
  });
  return res.json({ apiTokens, count, hasMore });
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  
  let { 
    name,
    signature,
    typeToken,
    webhookUrl,
    webhookToken,
    configToken,
    timeOutTicketReOpen,
    ticketSetStatus,
    userId,
    queueId,
    whatsappId
  } = req.body
  if(userId === -1){
    userId = null
  }
  if(queueId === -1){
    queueId = null
  }

  const apiToken = await CreateService({
    name,
    signature,
    typeToken,
    webhookUrl,
    webhookToken,
    configToken,
    timeOutTicketReOpen,
    ticketSetStatus,
    userId,
    queueId,
    whatsappId
    })
  
  return res.status(200).json(apiToken);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const { apiTokenId } = req.params;

  const apiToken = await ShowApiTokenService(apiTokenId);

  return res.status(200).json(apiToken);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {

  let {  
    name,
    signature,
    typeToken,
    webhookUrl,
    webhookToken,
    configToken,
    timeOutTicketReOpen,
    ticketSetStatus,
    userId,
    queueId,
    whatsappId} = req.body
  
    let {apiTokenId:id} = req.params

  if(userId === -1){
    userId = null
  }
  if(queueId === -1){
    queueId = null
  }
  
  const table = await UpdateService({
    id,
    name, 
    signature,
    typeToken,
    webhookUrl,
    webhookToken,
    configToken,
    timeOutTicketReOpen,
    ticketSetStatus,
    userId,
    queueId,
    whatsappId
    })


  return res.status(200).json(table);
};



export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { apiTokenId } = req.params;

  await DeleteService(apiTokenId);

  const io = getIO();
  io.emit("apiToken", {
    action: "delete",
    apiTokenId
  });

  return res.status(200).json({ message: "apiToken deleted" });
};
