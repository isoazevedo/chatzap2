import "./bootstrap";
import "reflect-metadata";
import "express-async-errors";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import * as Sentry from "@sentry/node";
import "./database";
import uploadConfig from "./config/upload";
import AppError from "./errors/AppError";
import routes from "./routes";
import { logger } from "./utils/logger";



Sentry.init({ dsn: process.env.SENTRY_DSN });




const app = express();


app.use(
  cors({
    credentials: true,
    origin: process.env.FRONTEND_URL
  })
);
app.use(cookieParser());
app.use(express.json());
app.use(Sentry.Handlers.requestHandler());
app.use("/public", express.static(uploadConfig.directory));
app.use(routes);

app.use(Sentry.Handlers.errorHandler());

app.use(async (err: Error, req: Request, res: Response, _: NextFunction) => {
  if (err instanceof AppError) {
    const responseError = res.status(err.statusCode).json({ error: err.message });
    if(err?.message ==='ERR_SESSION_EXPIRED') return responseError
    if(err?.message ==='ERR_DUPLICATED_CONTACT') return responseError
    if(err?.message ==="Invalid token. We'll try to assign a new one on next request") return responseError   
    Sentry.captureException(err);
    logger.warn(err);
    return responseError
  }
  Sentry.captureException(err);
  logger.error(err);
  return res.status(400).json({ error: { message: err.message, stack: err.stack } });
});

export default app;
