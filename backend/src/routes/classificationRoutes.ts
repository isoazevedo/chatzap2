import { Router } from "express";

import isAuth from "../middleware/isAuth";
import * as ClassificationController from "../controllers/ClassificationController";

const classificationRoutes = Router();

classificationRoutes.get("/classification", isAuth, ClassificationController.index);

classificationRoutes.post("/classification", isAuth, ClassificationController.store);

classificationRoutes.put("/classification/:classificationId", isAuth, ClassificationController.update);

classificationRoutes.get("/classification/:classificationId", isAuth, ClassificationController.show);

classificationRoutes.delete("/classification/:classificationId", isAuth, ClassificationController.remove);

export default classificationRoutes;
