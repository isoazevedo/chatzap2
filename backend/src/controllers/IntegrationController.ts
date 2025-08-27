import { Request, Response } from "express";
import { getIO } from "../libs/socket";
import { CreateService } from "../services/IntegrationService/CreateService";
import ListService from "../services/IntegrationService/ListService";
import UpdateService from "../services/IntegrationService/UpdateService";
import DeleteService from "../services/IntegrationService/DeleteService";
import { ShowIntegrationService } from "../services/IntegrationService/ShowService";


type IndexQuery = {
  searchParam?: string;
  contactId?: number | string;
  pageNumber?: string | number;
  user?: any;
  status?: string;
  integrationType?: string;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const {pageNumber, searchParam, integrationType } = req.query as IndexQuery;
  const { integrations, count, hasMore  } = await ListService({
    integrationType,
    searchParam,
    pageNumber
  });
  return res.json({ integrations, count, hasMore });
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  
  let { 
    name,
    apiUrl,
    apiToken,
    integrationType,
    message

  } = req.body


  const integration = await CreateService({
    name,
    apiUrl,
    apiToken,
    integrationType,
    message
    })
  
  return res.status(200).json(integration);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const { integrationId } = req.params;

  const integration = await ShowIntegrationService(integrationId);

  return res.status(200).json(integration);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {

  let {  
    name,
    apiUrl,
    apiToken,
    integrationType,
    message
  } = req.body
  
    let {integrationId:id} = req.params


  
  const table = await UpdateService({
    id,
    name,
    apiUrl,
    apiToken,
    integrationType,
    message
    })


  return res.status(200).json(table);
};



export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { integrationId } = req.params;

  await DeleteService(integrationId);

  const io = getIO();
  io.emit("integrationId", {
    action: "delete",
    integrationId
  });

  return res.status(200).json({ message: "integrationId deleted" });
};
