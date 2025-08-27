import express from "express";
import isAuth from "../middleware/isAuth";
import { FindMessageLogs } from "../models/prisma/FindMessageLogs";
import { DeleteMessageLogs } from "../models/prisma/DeleteMessageLogs";
import { ReprocessMessageLogs } from "../models/prisma/ReprocessMessageLogs";
const MessageLogRoutes = express.Router();
const searchMessageLogs = new FindMessageLogs();
const deleteMessageLogs = new DeleteMessageLogs();
const reprocessMessageLogs = new ReprocessMessageLogs();



MessageLogRoutes.get("/messageLogs",  isAuth, searchMessageLogs.handle);

MessageLogRoutes.delete("/messageLogs",  isAuth, deleteMessageLogs.handle);

MessageLogRoutes.post("/reprocessMessage/:messageLogId",  isAuth, reprocessMessageLogs.handle);

export default MessageLogRoutes;
