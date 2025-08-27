import { Request, Response } from "express";
import { prisma } from "../../prisma/client";


export class DeleteMessageLogs {
    async handle(request: Request, response: Response) {

        const messageLogs = await prisma.messageLog.deleteMany({
            where: {}
        })
        return response.json({ messageLogs})

    }
}