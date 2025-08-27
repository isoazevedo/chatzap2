import AppError from "../../errors/AppError";
import Contact from "../../models/Contact";

interface ExtraInfo {
  name: string;
  value: string;
}

interface Request {
  name: string;
  number: string;
  email?: string;
  profilePicUrl?: string;
  extraInfo?: ExtraInfo[];
  queueId?: number;
  lid?: string;
}

let CreateContactService = async ({
  name,
  number,
  email = "",
  extraInfo = [],
  queueId,
  lid,
  profilePicUrl
}: Request): Promise<Contact> => {

  if(queueId === -1){
    queueId = null
  }
  
  number = number.toString()
  const numberExists = await Contact.findOne({
    where: { number: number || ""  }
  }
  
  );

  if (numberExists) {
    throw new AppError("ERR_DUPLICATED_CONTACT");
  }

  const contact = await Contact.create(
    {
      name,
      number,
      email,
      profilePicUrl,
      extraInfo,
      queueId,
      lid
    },
    {
      include: ["extraInfo"]
    }
  );

  return contact;
};

export default CreateContactService;
