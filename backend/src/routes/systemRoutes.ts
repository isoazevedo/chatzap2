import { Router } from "express";
import isAuth from "../middleware/isAuth";

import * as sytemController from "../controllers/SystemController";

const systemRoutes = Router();

systemRoutes.post("/restartpm2", sytemController.restartPm2);

systemRoutes.get("/logs", sytemController.findLogs);





export default systemRoutes;
