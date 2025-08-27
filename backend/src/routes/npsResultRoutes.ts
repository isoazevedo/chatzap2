import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as NpsResultController from "../controllers/NpsResultController";

const npsResultRoutes = Router();


npsResultRoutes.get("/npsResult", isAuth, NpsResultController.index);

npsResultRoutes.post("/npsStart", isAuth, NpsResultController.store);

npsResultRoutes.post("/npsResult", isAuth, NpsResultController.store);

npsResultRoutes.get("/npsResult/:npsResultId", isAuth, NpsResultController.show);

npsResultRoutes.put("/npsResult/:npsResultId", isAuth, NpsResultController.update);

npsResultRoutes.delete("/npsResult/:npsResultId", isAuth, NpsResultController.remove);

export default npsResultRoutes;
