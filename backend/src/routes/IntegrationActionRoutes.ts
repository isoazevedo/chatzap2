import express from "express";
import isAuth from "../middleware/isAuth";
import * as IntegrationActionController from "../controllers/IntegrationActionController";
const integrationActionRoutes = express.Router();



integrationActionRoutes.post("/integration-actions" , isAuth , IntegrationActionController.integrationActionsExecute);

integrationActionRoutes.post("/integration-actions/receive-transfer-ticket-echat" ,  IntegrationActionController.integrationActionsReceiveTransferTicketEchat);




export default integrationActionRoutes;
