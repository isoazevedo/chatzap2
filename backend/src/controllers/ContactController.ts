import * as Yup from "yup";
import { Request, Response } from "express";
import { getIO } from "../libs/socket";
import ListContactsService from "../services/ContactServices/ListContactsService";
import ListContactsAdminService from "../services/ContactServices/ListContactsAdminService";
import CreateContactService from "../services/ContactServices/CreateContactService";
import ShowContactService from "../services/ContactServices/ShowContactService";
import UpdateContactService from "../services/ContactServices/UpdateContactService";
import DeleteContactService from "../services/ContactServices/DeleteContactService";
import CheckContactBaileys from "../services/BaileysServices/WbotServices/CheckNumber"
import GetProfilePicUrlBaileys from "../services/BaileysServices/WbotServices/GetProfilePicUrl"
import AppError from "../errors/AppError";
import GetDefaultWhatsApp from "../helpers/GetDefaultWhatsApp";

type IndexQuery = {
  searchParam: string;
  pageNumber: string;
};

type IndexAdminQuery = {
  searchParam?: string;
  pageNumber?: string;
  searchContactId?: string;
  searchUserId?: string;
  searchInitialDate?: string;
  searchFinalDate?: string;
  showAll?: string;
  numberPrefix?: string;
  invertPrefix?: string;
};

interface ExtraInfo {
  name: string;
  value: string;/*  */
}
interface ContactData {
  name: string;
  number: string;
  email?: string;
  extraInfo?: ExtraInfo[];
  fixedQueueId: number;
}

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { searchParam, pageNumber } = req.query as IndexQuery;

  const { contacts, count, hasMore } = await ListContactsService({
    searchParam,
    pageNumber
  });

  return res.json({ contacts, count, hasMore });
};

export const indexAdmin = async (req: Request, res: Response): Promise<Response> => {
  const {
    pageNumber,
    searchParam,
    searchContactId,
    searchUserId,
    searchInitialDate,
    searchFinalDate,
    showAll,
    numberPrefix,
    invertPrefix
  } = req.query as IndexAdminQuery;

  const { contacts, count, hasMore } = await ListContactsAdminService({
    searchParam,
    pageNumber,
    searchContactId,
    searchUserId,
    searchInitialDate,
    searchFinalDate,
    showAll,
    numberPrefix,
    invertPrefix
  });

  return res.status(200).json({ contacts, count, hasMore });
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const newContact: ContactData = req.body;
  newContact.number = newContact.number.replace(/\D/g, '')

  const schema = Yup.object().shape({
    name: Yup.string().required(),
    number: Yup.string()
      .required()
      .matches(/^\d+$/, "Invalid number format. Only numbers is allowed.")
  });

  try {
    await schema.validate(newContact);
  } catch (err: any) {
    throw new AppError("ERR_VALIDATE_CONTACT", 403);
  }


  const defaultWhatsapp = await GetDefaultWhatsApp();

  const { lib } = defaultWhatsapp
  let validNumber: any
  let profilePicUrl: any

  const { lid, jid } = await CheckContactBaileys(newContact.number)


  profilePicUrl = await GetProfilePicUrlBaileys(jid);

  const contact = await CreateContactService({
    ...newContact,
    profilePicUrl,
    number: jid,
    lid: lid
  });


  const io = getIO();
  io.emit("contact", {
    action: "create",
    contact
  });
  return res.status(200).json(contact);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const { contactId } = req.params;
  const contact = await ShowContactService(contactId);
  return res.status(200).json(contact);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const contactData: ContactData = req.body;

  const schema = Yup.object().shape({
    name: Yup.string(),
    number: Yup.string().matches(
      /^\d+$/,
      "Invalid number format. Only numbers is allowed."
    )
  });

  try {
    await schema.validate(contactData);
  } catch (err: any) {
    throw new AppError("ERR_VALIDATE_CONTACT", 403);
  }



  const { contactId } = req.params;

  const contact = await UpdateContactService({ contactData, contactId });

  const io = getIO();
  io.emit("contact", {
    action: "update",
    contact
  });

  return res.status(200).json(contact);
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { contactId } = req.params;

  await DeleteContactService(contactId);

  const io = getIO();
  io.emit("contact", {
    action: "delete",
    contactId
  });

  return res.status(200).json({ message: "Contact deleted" });
};

export const removeFiltered = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const {
    searchParam,
    searchContactId,
    searchInitialDate,
    searchFinalDate,
    numberPrefix,
    invertPrefix
  } = req.body;

  const { contacts } = await ListContactsAdminService({
    searchParam,
    pageNumber: "1",
    searchContactId,
    searchInitialDate,
    searchFinalDate,
    numberPrefix,
    invertPrefix
  });

  const deletedCount = await Promise.all(
    contacts.map(async (contact) => {
      await DeleteContactService(contact.id.toString());
      return contact.id;
    })
  );

  const io = getIO();
  deletedCount.forEach(contactId => {
    io.emit("contact", {
      action: "delete",
      contactId: contactId.toString()
    });
  });

  return res.status(200).json({ 
    message: `${deletedCount.length} contacts deleted`,
    deletedCount: deletedCount.length
  });
};

