import { Router } from "express";
import userRoutes from "./userRoutes";
import authRoutes from "./authRoutes";
import settingRoutes from "./settingRoutes";
import contactRoutes from "./contactRoutes";
import ticketRoutes from "./ticketRoutes";
import whatsappRoutes from "./whatsappRoutes";
import messageRoutes from "./messageRoutes";
import whatsappSessionRoutes from "./whatsappSessionRoutes";
import queueRoutes from "./queueRoutes";
import quickAnswerRoutes from "./quickAnswerRoutes";
import queueOptionRoutes from "./queueOptionRoutes";
import scheduleRoutes from "./scheduleRoutes";
import tagRoutes from "./tagRoutes";
import reportRoutes from "./reportRoutes"
import apiRoutes from "./apiRoutes";
import botRouter from "./botRoutes"
import categoryClassificationRoutes from "./categoryClassificationRoutes";
import subCategoryClassificationRoutes from "./subCategoryClassificationRoutes";
import classificationRoutes from "./classificationRoutes";
import MessageLogRoutes from "./messageLogRoutes";
import npsSurveyRoutes from "./npsSurveyRoutes";
import npsOptionRoutes from "./npsOptionRoutes";
import npsResultRoutes from "./npsResultRoutes";
import systemRoutes from "./systemRoutes";
import expedientRoutes from "./expedientRoutes";
import workingHourRoutes from "./workingHoursRoutes";
import notWorkingHoursRoutes from "./notWorkingHoursRoutes";
import apiTokenRoutes from "./ApiTokenRoutes";
import integrationRoutes from "./IntegrationRoutes";
import integrationActionRoutes from "./IntegrationActionRoutes";
import locationRoutes from "./locationRoutes";
const routes = Router();

routes.use(userRoutes);
routes.use("/auth", authRoutes);
routes.use(settingRoutes);
routes.use(contactRoutes);
routes.use(ticketRoutes);
routes.use(whatsappRoutes);
routes.use(messageRoutes);
routes.use(messageRoutes);
routes.use(whatsappSessionRoutes);
routes.use(queueRoutes);
routes.use(quickAnswerRoutes);
routes.use(queueOptionRoutes);
routes.use(scheduleRoutes);
routes.use(tagRoutes);
routes.use(reportRoutes);
routes.use(botRouter);
routes.use("/api", apiRoutes);
routes.use(categoryClassificationRoutes);
routes.use(subCategoryClassificationRoutes);
routes.use(classificationRoutes);
routes.use(MessageLogRoutes);
routes.use(npsSurveyRoutes);
routes.use(npsOptionRoutes);
routes.use(npsResultRoutes);
routes.use(systemRoutes);
routes.use(expedientRoutes);
routes.use(workingHourRoutes);
routes.use(notWorkingHoursRoutes);
routes.use(apiTokenRoutes);
routes.use(integrationRoutes);
routes.use(integrationActionRoutes);
routes.use(locationRoutes);





export default routes;