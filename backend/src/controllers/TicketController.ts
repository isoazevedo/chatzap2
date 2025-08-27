import {Request, Response} from "express";
import {getIO} from "../libs/socket";
import CreateTicketService from "../services/TicketServices/CreateTicketService";
import DeleteTicketService from "../services/TicketServices/DeleteTicketService";
import ListTicketsService from "../services/TicketServices/ListTicketsService";
import ShowTicketService from "../services/TicketServices/ShowTicketService";
import ShowTicketUUIDService from "../services/TicketServices/ShowTicketFromUUIDService";
import UpdateTicketService from "../services/TicketServices/UpdateTicketService";
import Ticket from "../models/Ticket";
import { ExportTicketService } from "../services/TicketServices/ExportTicketService";
import ListTicketsAdminService from "../services/TicketServices/ListTicketsAdminService";
import UpdateTicketSingleService from "../services/TicketServices/UpdateTicketSingleService";
import { Op } from "sequelize";


type IndexQuery = {
    searchParam: string;
    pageNumber: string;
    status: string;
    date: string;
    updatedAt?: string;
    showAll: string;
    withUnreadMessages: string;
    queueIds: string;
    tags: string;
    tab: string;
    searchContactId: string;
    searchUserId:string;
    searchInitialDate:string;
    searchFinalDate:string;
    selectedUserIds:string;
    ticketId:string;
    ticketUUID:string;
};

interface TicketData {
    contactId: number;
    status: string;
    queueId: number;
    userId: number;
    transf: boolean;
    tma:any;
    whatsappId : number;
    reason: string;
}

export const index = async (req: Request, res: Response): Promise<Response> => {
    const {
        pageNumber,
        status,
        date,
        updatedAt,
        searchParam,
        showAll,
        queueIds: queueIdsStringified,
        tags: tagIdsStringified,
        tab,
        searchContactId,
        searchUserId,
        withUnreadMessages,
        searchInitialDate,
        searchFinalDate,
        selectedUserIds
    } = req.query as IndexQuery;

    const userId = req.user.id;






    let queueIds: number[] = [];
    let tagsIds: number[] = [];

    if (queueIdsStringified) {
        queueIds = JSON.parse(queueIdsStringified);
    }

    if (tagIdsStringified) {
        tagsIds = JSON.parse(tagIdsStringified);
    }

    let userIds: number[] = [];
    if (selectedUserIds) {
        userIds = JSON.parse(selectedUserIds);
    }


    const {tickets, count, hasMore} = await ListTicketsService({
        searchParam,
        tags: tagsIds,
        tab,
        pageNumber,
        status,
        date,
        updatedAt,
        showAll,
        userId,
        queueIds,
        withUnreadMessages,
        searchContactId,
        searchUserId,
        searchInitialDate,
        searchFinalDate,
        userIds
    });

    return res.status(200).json({tickets, count, hasMore});
};

export const indexAdmin = async (req: Request, res: Response): Promise<Response> => {
    const {
        pageNumber,
        status,
        date,
        updatedAt,
        searchParam,
        showAll,
        queueIds: queueIdsStringified,
        tags: tagIdsStringified,
        tab,
        searchContactId,
        searchUserId,
        withUnreadMessages,
        searchInitialDate,
        searchFinalDate,
        selectedUserIds,
        ticketId,
        ticketUUID
    } = req.query as IndexQuery;


    const userId = req.user.id;






    let queueIds: number[] = [];
    let tagsIds: number[] = [];

    if (queueIdsStringified) {
        queueIds = JSON.parse(queueIdsStringified);
    }

    if (tagIdsStringified) {
        tagsIds = JSON.parse(tagIdsStringified);
    }

    let userIds: number[] = [];
    if (selectedUserIds) {
        userIds = JSON.parse(selectedUserIds);
    }


    const {tickets, count, hasMore} = await ListTicketsAdminService({
        searchParam,
        tags: tagsIds,
        tab,
        pageNumber,
        status,
        date,
        updatedAt,
        showAll,
        userId,
        queueIds,
        withUnreadMessages,
        searchContactId,
        searchUserId,
        searchInitialDate,
        searchFinalDate,
        userIds,
        ticketId,
        ticketUUID
    });

    return res.status(200).json({tickets, count, hasMore});
};

export const store = async (req: Request, res: Response): Promise<Response> => {
    const {contactId, status, userId, queueId, whatsappId}: TicketData = req.body;



    const ticket = await CreateTicketService({contactId, status, userId, queueId, source:1, whatsappId });



    const io = getIO();
    io.to(ticket.status).emit("ticket", {
        action: "update",
        ticket
    });

    return res.status(200).json(ticket);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
    const {ticketId} = req.params;
    const contact = await ShowTicketService(ticketId);
    return res.status(200).json(contact);
};

export const showFromUUID = async (req: Request, res: Response): Promise<Response> => {
    const {uuid} = req.params;
    let ticket: Ticket = await ShowTicketUUIDService(uuid);
    return res.status(200).json(ticket);
};

export const update = async (
    req: Request,
    res: Response
): Promise<Response> => {

    const currentUserId = req.user.id
    const { ticketId } = req.params;
    const ticketData: TicketData = req.body;
    const { ticket } = await UpdateTicketService({
        ticketData,
        ticketId,
        currentUserId
    });



    return res.status(200).json(ticket);
};
export const updateAdmin = async (
    req: Request,
    res: Response
): Promise<Response> => {

    const currentUserId = req.user.id
    const { ticketId } = req.params;
    const ticketData: TicketData = req.body;
    const ticket = await UpdateTicketSingleService({
        ticketData,
        ticketId,
        currentUserId
    });



    return res.status(200).json(ticket);
};

export const remove = async (
    req: Request,
    res: Response
): Promise<Response> => {
    const { ticketId } = req.params;
    const ticket = await DeleteTicketService(ticketId);
    const io = getIO();
    io.to(ticket.status)
        .to(ticketId)
        .to("notification")
        .emit("ticket", {
            action: "delete",
            ticketId: +ticketId
        });

    return res.status(200).json({ message: "ticket deleted" });
};

export const exportTicket = async (
    req: Request,
    res: Response
  ): Promise<Response> => {
    const { initialDate, finalDate, contact } = req.body;
     const data = await ExportTicketService({ initialDate, finalDate, contact })
    return res.status(200).json(data);
  };
