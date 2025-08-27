import express from "express";
import isAuth from "../middleware/isAuth";
import * as ApiTokenController from "../controllers/ApiTokenController";
const apiTokenRoutes = express.Router();

apiTokenRoutes.get("/api-token", isAuth, ApiTokenController.index);

apiTokenRoutes.post("/api-token" , isAuth , ApiTokenController.store);

apiTokenRoutes.put("/api-token/:apiTokenId", isAuth, ApiTokenController.update);

apiTokenRoutes.get("/api-token/:apiTokenId", isAuth, ApiTokenController.show);

apiTokenRoutes.delete("/api-token/:apiTokenId", isAuth, ApiTokenController.remove);

export default apiTokenRoutes;
