import Contact from "../../models/Contact";
import AppError from "../../errors/AppError";
import Queue from "../../models/Queue";

const ShowContactService = async (id: string | number): Promise<Contact> => {
  const contact = await Contact.findByPk(id, 
    { 
      include: 
      ["extraInfo", 
      { model: Queue, as: "queue", attributes: ["name","id","color"] }]
     });
  if (!contact) {
    throw new AppError("ERR_NO_CONTACT_FOUND", 404);
  }

  return contact;
};

export default ShowContactService;
