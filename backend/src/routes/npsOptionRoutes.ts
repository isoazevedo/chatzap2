import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as npsOptionController from "../controllers/NpsOptionController";

const npsOptionRoutes = Router();

npsOptionRoutes.get("/npsSurveyOption/:npsSurveyId", isAuth, npsOptionController.index);

npsOptionRoutes.post("/npsOption", isAuth, npsOptionController.store);

npsOptionRoutes.get("/npsOption/:npsOptionId", isAuth, npsOptionController.show);

npsOptionRoutes.put("/npsOption/:npsOptionId", isAuth, npsOptionController.update);

npsOptionRoutes.get("/npsOption/:npsOptionId", isAuth, npsOptionController.show);

npsOptionRoutes.delete("/npsOption/:npsOptionId", isAuth, npsOptionController.remove);

export default npsOptionRoutes;
