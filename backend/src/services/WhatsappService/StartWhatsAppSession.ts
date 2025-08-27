import { getIO } from "../../libs/socket";
import { initWbotBaileys } from "../../libs/baileys/wbot";
import Whatsapp from "../../models/Whatsapp";
import { logger } from "../../utils/logger";
import { wbotMessageListenerBaileys } from "../BaileysServices/WbotServices/wbotMessageListener";



export const StartWhatsAppSession = async (
  whatsapp: Whatsapp
): Promise<void> => {
  await whatsapp.update({ status: "OPENING" });

  const io = getIO();
  io.emit("whatsappSession", {
    action: "update",
    session: whatsapp
  });

  try {
   //console.log("if baileys ")
    const wbot = await initWbotBaileys(whatsapp);
    wbotMessageListenerBaileys(wbot);
  } catch (err) {
    logger.error(err);
  }


};
