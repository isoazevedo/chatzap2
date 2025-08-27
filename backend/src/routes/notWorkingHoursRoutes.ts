import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as NotWorkingHourController from "../controllers/NotWorkingHourController";

const notWorkingHoursRoutes = Router();
notWorkingHoursRoutes.post("/notWorkingHour", isAuth, NotWorkingHourController.store);

notWorkingHoursRoutes.get("/notWorkingHourList/:expedientId", isAuth, NotWorkingHourController.index);

notWorkingHoursRoutes.get("/notWorkingHour/:notWorkingHourId", isAuth, NotWorkingHourController.show);

notWorkingHoursRoutes.put("/notWorkingHour/:notWorkingHourId", isAuth, NotWorkingHourController.update);

notWorkingHoursRoutes.delete("/notWorkingHour/:notWorkingHourId", isAuth, NotWorkingHourController.remove);

export default notWorkingHoursRoutes;
