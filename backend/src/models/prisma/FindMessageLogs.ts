import { Request, Response } from "express";
import { prisma } from "../../prisma/client";


export class FindMessageLogs {
    async handle(request: Request, response: Response) {
        const { searchParam, pageNumber, searchParamWitchError } = request.query;
        const limit = 20;
        const offset = limit * (+pageNumber - 1);
        let ticketId = undefined

        if(searchParamWitchError === "unknownType"){
            ticketId = 0
        }else
        if(searchParamWitchError === "wanType"){
            ticketId = -1
        }

        let whereCondition = {
            OR: [
                { body: { contains: String(searchParam) } },
                { messageId: { contains: String(searchParam) } },
                { jsonValue: { contains: String(searchParam) } },
                { remoteJid: { contains: String(searchParam) } },          
            ],
            ticketId
        }

        const messageLogs = await prisma.messageLog.findMany({
            where: whereCondition,
            take: 20 * Number(pageNumber),
            orderBy: {
                createdAt: 'desc'
            }
        })



        const count = await prisma.messageLog.count({
            where: whereCondition,
        })
        const hasMore = count > offset + messageLogs.length;
        return response.json({ messageLogs, count, hasMore })

    }
}