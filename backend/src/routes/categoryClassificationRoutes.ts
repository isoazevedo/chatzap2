import { Router } from "express";

import isAuth from "../middleware/isAuth";
import * as CategoryClController from "../controllers/CategoryClController";

const categoryClassificationRoutes = Router();

categoryClassificationRoutes.get("/categoryCl", isAuth, CategoryClController.index);

categoryClassificationRoutes.post("/categoryCl", isAuth, CategoryClController.store);

categoryClassificationRoutes.put("/categoryCl/:categoryClId", isAuth, CategoryClController.update);

categoryClassificationRoutes.get("/categoryCl/:categoryClId", isAuth, CategoryClController.show);

categoryClassificationRoutes.delete("/categoryCl/:categoryClId", isAuth, CategoryClController.remove);

export default categoryClassificationRoutes;
