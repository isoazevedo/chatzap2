import AppError from "../../errors/AppError";
import { prisma } from "../../prisma/client";
import { logger } from "../../utils/logger";
import { MessageLogsDTO } from "./dtos/MessageLogsDTO";

export class UpdateMessageLogs {
    async execute({
        id,
        messageType,
        jsonValue,
        logLevel,
        whatsappId,
        timeInProcess,
        logInfo,
        remoteJid,
        ticketId,
        ticketUuid,
        fromMe,
        messageId,
        body, }: MessageLogsDTO): Promise<MessageLogsDTO> {


        try {
            const messageLog = await prisma.messageLog.update({
                where: {
                    id
                }, data: {
                    messageType,
                    jsonValue,
                    logLevel,
                    whatsappId,
                    timeInProcess,
                    logInfo,
                    remoteJid,
                    fromMe,
                    messageId,
                    body,
                    ticketId,
                    ticketUuid,
                }
            })
            return messageLog

        } catch (error) {
            logger.error(error)
            throw new AppError("Erro ao atualizar o log")
        }

    }
}
