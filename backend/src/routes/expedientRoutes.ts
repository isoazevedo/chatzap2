import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as ExpedientController from "../controllers/ExpedientController";

const expedientRoutes = Router();
expedientRoutes.post("/expedient", isAuth, ExpedientController.store);

expedientRoutes.get("/expedient", isAuth, ExpedientController.index);

expedientRoutes.post("/expedientHigh", isAuth, ExpedientController.storeHigh);

expedientRoutes.get("/expedient/:expedientId", isAuth, ExpedientController.show);

expedientRoutes.put("/expedient/:expedientId", isAuth, ExpedientController.update);

expedientRoutes.delete("/expedient/:expedientId", isAuth, ExpedientController.remove);

export default expedientRoutes;
