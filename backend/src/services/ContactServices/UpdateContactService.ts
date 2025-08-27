import AppError from "../../errors/AppError";
import GetDefaultWhatsApp from "../../helpers/GetDefaultWhatsApp";
import Contact from "../../models/Contact";
import ContactCustomField from "../../models/ContactCustomField";
import CheckContactBaileys from "../../services/BaileysServices/WbotServices/CheckNumber"
import GetProfilePicUrlBaileys from "../../services/BaileysServices/WbotServices/GetProfilePicUrl"
interface ExtraInfo {
  id?: number;
  name: string;
  value: string;
}
interface ContactData {
  email?: string;
  number?: string;
  name?: string;
  extraInfo?: ExtraInfo[];
  fixedQueueId: number;
  lid?: string;
}

interface Request {
  contactData: ContactData;
  contactId: string;
}

const UpdateContactService = async ({
  contactData,
  contactId
}: Request): Promise<Contact> => {
  let { email, name, number, extraInfo, fixedQueueId, lid } = contactData;
  if(fixedQueueId === -1){
    fixedQueueId = null
  }
  const contact = await Contact.findOne({
    where: { id: contactId },
    attributes: ["id", "name", "number", "email", "profilePicUrl", "fixedQueueId" , "isGroup"],
    include: ["extraInfo","queue"]
  });
  let profilePicUrl = contact.profilePicUrl;
  if(number !== contact.number){
    const defaultWhatsapp = await GetDefaultWhatsApp();

    number = number.replace(/\D/g, '')

    const {lib} = defaultWhatsapp
    let validNumber: any
    
  

    if(lib === 'baileys'){
      validNumber = await CheckContactBaileys(contactData.number)
      profilePicUrl = await GetProfilePicUrlBaileys(validNumber);
  
    }
  }

  if (!contact) {
    throw new AppError("ERR_NO_CONTACT_FOUND", 404);
  }

  if (extraInfo) {
    await Promise.all(
      extraInfo.map(async info => {
        await ContactCustomField.upsert({ ...info, contactId: contact.id });
      })
    );

    await Promise.all(
      contact.extraInfo.map(async oldInfo => {
        const stillExists = extraInfo.findIndex(info => info.id === oldInfo.id);

        if (stillExists === -1) {
          await ContactCustomField.destroy({ where: { id: oldInfo.id } });
        }
      })
    );
  }

  await contact.update({
    name,
    number,
    profilePicUrl,
    email,
    fixedQueueId,
    lid
  });

  await contact.reload({
    attributes: ["id", "name", "number", "email", "profilePicUrl" , "fixedQueueId", "lid"],
    include: ["extraInfo","queue"]
  });

  return contact;
};

export default UpdateContactService;
