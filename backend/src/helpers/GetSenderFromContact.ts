import Contact from "../models/Contact";

interface GetSenderFromContactParams {
  contact: Contact;
  isGroup?: boolean;
}

const GetSenderFromContact = ({ contact, isGroup = false }: GetSenderFromContactParams): string => {
  const number = contact?.number && `${contact.number}@${isGroup ? "g.us" : "s.whatsapp.net"}`;
  const lid = contact?.lid && `${contact.lid}@lid`;
  
  let sender = "";
  if (contact.lidOrJid === "lid") {
    sender = lid;
  } else {
    sender = number;
  }
  console.log("sender >>>", sender);
  
  return sender;
};

export default GetSenderFromContact; 