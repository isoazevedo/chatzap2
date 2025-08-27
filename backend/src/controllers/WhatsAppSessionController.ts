import { getWbotBaileys } from './../libs/baileys/wbot';
import { Request, Response } from "express";
import{removeWbot} from "../libs/baileys/wbot"
import DeleteBaileysService from "../services/BaileysServices/DeleteBaileysService";
import ShowWhatsAppService from "../services/WhatsappService/ShowWhatsAppService";
import { StartWhatsAppSession } from "../services/WhatsappService/StartWhatsAppSession";

const store = async (req: Request, res: Response): Promise<Response> => {
  const { whatsappId } = req.params;
  const whatsapp = await ShowWhatsAppService(whatsappId);

  StartWhatsAppSession(whatsapp);

  return res.status(200).json({ message: "Starting session." });
};

const update = async (req: Request, res: Response): Promise<Response> => {
  const { whatsappId } = req.params;

  const whatsapp = await ShowWhatsAppService(whatsappId)



  StartWhatsAppSession(whatsapp);

  return res.status(200).json({ message: "Starting session." });
};

const remove = async (req: Request, res: Response): Promise<Response> => {
  const { whatsappId } = req.params;
  const whatsapp = await ShowWhatsAppService(whatsappId);

  if (whatsapp.status === 'CONNECTED') {
    await whatsapp.update({ status: "DISCONNECTED"});

      const wbot = getWbotBaileys(whatsapp.id);

      try {
        //await whatsapp.update({session:""})
        await DeleteBaileysService(whatsappId);
        await removeWbot(parseInt(whatsappId))

        setTimeout(() => {
          StartWhatsAppSession(whatsapp) 
        }, 2000); 
             
      } catch (error) {    
      }
  }

  return res.status(200).json({ message: "Session disconnected." });
};

export default { store, remove, update };
