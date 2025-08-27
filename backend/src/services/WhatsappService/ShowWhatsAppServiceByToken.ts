import Whatsapp from "../../models/Whatsapp";
import AppError from "../../errors/AppError";
import Queue from "../../models/Queue";
import QueueOption from "../../models/QueueOption";

const ShowWhatsAppServiceByToken = async (token: string | number): Promise<Whatsapp> => {
  const whatsapp = await Whatsapp.findOne({
    where:{
      token
    },
    include: [
      {
        model: Queue,
        as: "queues",
        attributes: ["id", "name", "color", "greetingMessage"],
        include: [{ model: QueueOption, as: "options" }]
      }
    ],
    order: [["queues", "name", "ASC"]],attributes:{exclude: ['session']}
  });

  if (!whatsapp) {
    throw new AppError("ERR_INVALID_TOKEN_FOUND", 404);
  }
  //, attributes:{exclude: ['session']},
  return whatsapp;
};

export default ShowWhatsAppServiceByToken;
