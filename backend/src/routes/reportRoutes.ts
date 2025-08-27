import { Router } from "express";

import isAuth from "../middleware/isAuth";
import * as ReportController from "../controllers/ReportController";

const reportRoutes = Router();

reportRoutes.get("/report/attendance", isAuth, ReportController.reportAttendance);

reportRoutes.get("/report/classification", isAuth, ReportController.reportClassification);

reportRoutes.get("/report/nps", isAuth, ReportController.reportNps);

reportRoutes.get("/dash/attendance", isAuth, ReportController.dash);

reportRoutes.get("/monitor", isAuth, ReportController.monitor);




export default reportRoutes;