import { Request, Response } from "express";

import { ReceiveTransferTicketEchatService } from "../services/IntegrationActionService/ReceiveTransferTicketEchatService";
import { IntegrationActionsExecuteService } from "../services/IntegrationActionService/IntegrationActionsExecuteService";




export const integrationActionsExecute = async (req: Request, res: Response): Promise<Response> => {

  let {
    integrationId,
    ticketId

  } = req.body


  const integration = await IntegrationActionsExecuteService({
    integrationId,
    ticketId
  })

  return res.status(200).json(integration);
};
export const integrationActionsReceiveTransferTicketEchat = async (req: Request, res: Response): Promise<Response> => {
const {ticket, integration} = req.body
 const {status, message} = await ReceiveTransferTicketEchatService({ticket, integration})
  return res.status(200).json({status, message});

}


