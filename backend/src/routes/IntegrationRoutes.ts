import express from "express";
import isAuth from "../middleware/isAuth";
import * as IntegrationController from "../controllers/IntegrationController";
const integrationRoutes = express.Router();

integrationRoutes.get("/integration", isAuth, IntegrationController.index);

integrationRoutes.post("/integration" , isAuth , IntegrationController.store);

integrationRoutes.put("/integration/:integrationId", isAuth, IntegrationController.update);

integrationRoutes.get("/integration/:integrationId", isAuth, IntegrationController.show);

integrationRoutes.delete("/integration/:integrationId", isAuth, IntegrationController.remove);

export default integrationRoutes;
