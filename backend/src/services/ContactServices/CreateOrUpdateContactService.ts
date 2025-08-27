import { getIO } from "../../libs/socket";
import Contact from "../../models/Contact";
import { logger } from "../../utils/logger";

interface ExtraInfo {
  name: string;
  value: string;
}

interface Request {
  name: string;
  number: string;
  isGroup: boolean;
  email?: string;
  profilePicUrl?: string;
  extraInfo?: ExtraInfo[];
  pushName?:string;
  msgExpiration?: number;
  fromMe?:boolean;
  lid?: string;
  lidOrJid: string;
}

export const formatNumber = (rawNumber: string) => {
  if (!rawNumber) return "";
  
  // Remove sufixos específicos do WhatsApp
  let cleanNumber = rawNumber
    .replace("@s.whatsapp.net", "")
    .replace("@lid", "")
    .replace("@g.us", "");
  
  // Se houver dois pontos, pega apenas a primeira parte
  const splitNumber = cleanNumber.split(':');
  const firstPart = splitNumber[0];
  
  // Remove todos os caracteres não numéricos
  return firstPart.replace(/[^0-9]/g, "");
}

const CreateOrUpdateContactService = async ({
  name,
  number: rawNumber,
  profilePicUrl,
  isGroup,
  email = "",
  extraInfo = [],
  pushName,
  msgExpiration,
  fromMe,
  lid,
  lidOrJid
}: Request): Promise<Contact> => {
  const number = isGroup ? rawNumber : formatNumber(rawNumber)
  const io = getIO();
  let contact: Contact | null;

  contact = await Contact.findOne({ where: { number: number.toString() || "" } });

  if(!contact && lid){
    contact = await Contact.findOne({ where: { lid } });

  }

  if (contact) {

    if((contact.name.substring(0, 12) === contact.number.substring(0, 12)) && pushName ){
      contact.update({ name: pushName })
    }
    contact.update({ profilePicUrl });
    if((msgExpiration != contact.msgExpiration) && !fromMe){
     await contact.update({ msgExpiration })
      logger.info(`Contexto de expiração atualizado ${contact.name}`)
    }

    io.emit("contact", {
      action: "update",
      contact
    });
  } else {
    contact = await Contact.create({
      name,
      number,
      profilePicUrl,
      email,
      isGroup,
      extraInfo,
      lid,
      lidOrJid
    });


    io.emit("contact", {
      action: "create",
      contact
    });
  }

  if(contact.lidOrJid !== lidOrJid){
    await contact.update({ lidOrJid })
  }

  if(!contact.lid){
    await contact.update({ lid })
  }
  if(!contact.number){
    await contact.update({ number })
  }

  return contact;
};

export default CreateOrUpdateContactService;