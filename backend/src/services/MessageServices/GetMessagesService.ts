import AppError from "../../errors/AppError";
import Message from "../../models/Message";
import Ticket from "../../models/Ticket";

interface Request {
  id: string;
}

const GetMessageService = async ({ id }: Request): Promise<Message> => {
  const messageExists = await Message.findOne({
    where: { id },
    include: [
      {
        model: Ticket,
        as: "ticket",
        include: ["contact"]
      }
    ]
  });

  if (!messageExists) {
    throw new AppError("MESSAGE_NOT_FIND");
  }

  return messageExists;
};

export default GetMessageService;
