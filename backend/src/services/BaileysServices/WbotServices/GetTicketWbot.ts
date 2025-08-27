
import { getWbotBaileys } from "../../../libs/baileys/wbot";
import GetDefaultWhatsApp from "../../../helpers/GetDefaultWhatsApp";
import Ticket from "../../../models/Ticket";
import { WASocket } from "@whiskeysockets/baileys";
import { Store } from "../../../libs/baileys/store";

type Session = WASocket & {
  id?: number;
  store?: Store;
};



const GetTicketWbot = async (ticket: Ticket ): Promise<Session> => {
  if (!ticket.whatsappId) {
    const defaultWhatsapp = await GetDefaultWhatsApp();

    await ticket.$set("whatsapp", defaultWhatsapp);
  }

  const wbot = getWbotBaileys(ticket.whatsappId);

  return wbot;
};

export default GetTicketWbot;
