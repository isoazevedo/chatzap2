import { getIO } from "../../libs/socket";
import Contact from "../../models/Contact";

interface Request {
  contactId: string | number;
  commandBot?: string;
}

const UpdateCommandFromContactIdService = async ({
  contactId,
  commandBot = ""
}: Request): Promise<Contact> => {
  

  const io = getIO();
  let contact: Contact | null;

  contact = await Contact.findOne({ where: { id:contactId } });

  if (contact) {
    contact.update({ commandBot: commandBot });

    io.emit("contact", {
      action: "update",
      contact
    });
  } 

  return contact;
};

export default UpdateCommandFromContactIdService;
