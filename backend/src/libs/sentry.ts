import * as Sentry from "@sentry/node";
import { logger } from "../utils/logger";
export const sentry = (err) =>{
    Sentry.captureException(err);
    logger.error(err)
    console.error(err)
}