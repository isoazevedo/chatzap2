
export interface MessageLogsDTO {
    id: string;
    messageType?: string;
    jsonValue?: string;
    logLevel?: string;
    whatsappId?: number;
    timeInProcess?:number;
    logInfo?: string;
    remoteJid?: string;
    fromMe?: boolean;
    messageId?: string;
    body?: string;
    ticketId?: number;
    ticketUuid?: string;

}
