import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as NpsSurveyController from "../controllers/NpsSurveyController";

const npsSurveyRoutes = Router();


npsSurveyRoutes.get("/npsSurvey", isAuth, NpsSurveyController.index);

npsSurveyRoutes.post("/npsSurvey", isAuth, NpsSurveyController.store);

npsSurveyRoutes.post("/npsSurveyHigh", isAuth, NpsSurveyController.storeHigh);

npsSurveyRoutes.get("/npsSurvey/:npsSurveyId", isAuth, NpsSurveyController.show);

npsSurveyRoutes.put("/npsSurvey/:npsSurveyId", isAuth, NpsSurveyController.update);

npsSurveyRoutes.get("/npsSurvey/:npsSurveyId", isAuth, NpsSurveyController.show);

npsSurveyRoutes.delete("/npsSurvey/:npsSurveyId", isAuth, NpsSurveyController.remove);

export default npsSurveyRoutes;
