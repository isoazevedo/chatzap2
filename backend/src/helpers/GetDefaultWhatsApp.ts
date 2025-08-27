import AppError from "../errors/AppError";
import Whatsapp from "../models/Whatsapp";

const GetDefaultWhatsApp = async (): Promise<Whatsapp> => {
  let defaultWhatsapp = await Whatsapp.findOne({
    where: { isDefault: true, status:"CONNECTED" }
  });

  if (!defaultWhatsapp) {
   defaultWhatsapp = await Whatsapp.findOne({where: {status:"CONNECTED"}
  });
  }
  if (!defaultWhatsapp) {
     throw new AppError("ERR_NO_DEF_WAPP_FOUND");
   }

  return defaultWhatsapp;
};

export default GetDefaultWhatsApp;
