import { proto } from "@whiskeysockets/baileys";
import { CreateMessageLogs } from "../../models/prisma/CreateMessageLogs";
import { getBodyMessage, getTypeMessage } from "../BaileysServices/WbotServices/wbotMessageListener";


export const logCapture =async (message: proto.IWebMessageInfo, whatsappId:number) => {




    const createMessageLog = new CreateMessageLogs()
    const result = await createMessageLog.execute({
        messageType: getTypeMessage(message) || "",
        jsonValue: JSON.stringify(message),
        logLevel: "recebido da baileys",
        whatsappId,
        timeInProcess:0,
        logInfo:"",
        remoteJid:message.key.remoteJid,
        fromMe:message.key.fromMe,
        messageId:message.key.id,
        body:getBodyMessage(message)||""
    })
    return result



}
