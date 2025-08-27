import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as WorkingHourController from "../controllers/WorkingHourController";

const workingHourRoutes = Router();
workingHourRoutes.post("/workingHour", isAuth, WorkingHourController.store);

workingHourRoutes.get("/workingHourList/:expedientId", isAuth, WorkingHourController.index);

workingHourRoutes.get("/workingHour/:workingHourId", isAuth, WorkingHourController.show);

workingHourRoutes.put("/workingHour/:workingHourId", isAuth, WorkingHourController.update);

workingHourRoutes.delete("/workingHour/:workingHourId", isAuth, WorkingHourController.remove);

export default workingHourRoutes;
