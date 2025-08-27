import { prisma } from "../../prisma/client";
import { CreteMessageLogsDTO } from "./dtos/CreteMessageLogsDTO";
import { MessageLogsDTO } from "./dtos/MessageLogsDTO";

export class CreateMessageLogs {
    async execute({
        messageType,
        jsonValue,
        logLevel,
        whatsappId,
        timeInProcess,
        logInfo,
        remoteJid,
        fromMe,
        messageId,
        body, }: CreteMessageLogsDTO): Promise <MessageLogsDTO> {

            const messageLog = await prisma.messageLog.create({
                data:{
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
                }
            })
            return messageLog
    }
}
