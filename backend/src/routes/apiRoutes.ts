import express from "express";
import multer from "multer";
import uploadConfig from "../config/upload";
import * as ApiController from "../controllers/ApiController";

const upload = multer(uploadConfig);
const ApiRoutes = express.Router();

const messageBuffer: any[] = [];
let isProcessing = false;

const bufferMiddleware = (req, res, next) => {
    messageBuffer.push({ req, res, next });
    if (!isProcessing) {
        isProcessing = true;
        const intervalId = setInterval(() => {
            if (messageBuffer.length > 0) {
                const { req, res, next } = messageBuffer.shift();
                next();
            } else {
                clearInterval(intervalId);
                isProcessing = false;
            }
        }, 2000);
    }
};

ApiRoutes.get("/documents", ApiController.documents);

ApiRoutes.post("/messages/send", upload.array("medias"), bufferMiddleware, ApiController.index);

export default ApiRoutes;