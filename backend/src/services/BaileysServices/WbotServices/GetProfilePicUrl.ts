import GetDefaultWhatsApp from "../../../helpers/GetDefaultWhatsApp";
import { getWbotBaileys } from "../../../libs/baileys/wbot";
import Contact from "../../../models/Contact";
import { formatNumber } from "../../ContactServices/CreateOrUpdateContactService";
import ProfilePicCacheService from "./ProfilePicCacheService";

const GetProfilePicUrl = async (number: string , whatsappId = null): Promise<string> => {
  let wbot 
  if(whatsappId){
    wbot = getWbotBaileys(whatsappId)
  }else{
    const defaultWhatsapp = await GetDefaultWhatsApp();
    wbot = getWbotBaileys(defaultWhatsapp.id);
  }

  const contactId = `${number}@s.whatsapp.net`;
  const cacheKey = contactId;
  const now = Date.now();
  const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 horas

  // Verifica cache em memória primeiro usando o serviço centralizado
  const cachedPic = ProfilePicCacheService.get(cacheKey);
  if (cachedPic) {
    return cachedPic;
  }

  // Verifica se existe no banco e se foi atualizado recentemente
  const formattedNumber = formatNumber(contactId);
  const existingContact = await Contact.findOne({
    where: { number: formattedNumber },
    attributes: ["profilePicUrl", "updatedAt"]
  });

  if (existingContact?.profilePicUrl && 
      existingContact.profilePicUrl !== `${process.env.FRONTEND_URL}/nopicture.png` &&
      existingContact.updatedAt &&
      (now - existingContact.updatedAt.getTime()) < CACHE_TTL) {
    // Usa foto do banco se foi atualizada recentemente
    ProfilePicCacheService.set(cacheKey, existingContact.profilePicUrl);
    return existingContact.profilePicUrl;
  }

  // Só faz a chamada para API se necessário
  let profilePicUrl: string;
  try {
    profilePicUrl = await wbot.profilePictureUrl(contactId);
    // Adiciona ao cache usando o serviço centralizado
    ProfilePicCacheService.set(cacheKey, profilePicUrl);
  } catch (err) {
    profilePicUrl = `${process.env.FRONTEND_URL}/nopicture.png`;
    // Também cacheia a imagem padrão para evitar tentativas repetidas
    ProfilePicCacheService.set(cacheKey, profilePicUrl);
  }

  return profilePicUrl;
};

export default GetProfilePicUrl;
