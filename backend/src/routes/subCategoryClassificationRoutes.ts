import { Router } from "express";

import isAuth from "../middleware/isAuth";
import * as SubCategoryClController from "../controllers/SubCategoryClController";

const subCategoryClassificationRoutes = Router();

subCategoryClassificationRoutes.get("/subCategoryCl", isAuth, SubCategoryClController.index);

subCategoryClassificationRoutes.post("/subCategoryCl", isAuth, SubCategoryClController.store);

subCategoryClassificationRoutes.put("/subCategoryCl/:subCategoryClId", isAuth, SubCategoryClController.update);

subCategoryClassificationRoutes.get("/subCategoryCl/:subCategoryClId", isAuth, SubCategoryClController.show);

subCategoryClassificationRoutes.delete("/subCategoryCl/:subCategoryClId", isAuth, SubCategoryClController.remove);

export default subCategoryClassificationRoutes;
