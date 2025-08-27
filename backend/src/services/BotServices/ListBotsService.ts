import Bot from "../../models/Bot";
import Queue from "../../models/Queue";
import User, { userAttributes } from "../../models/User";


const compareCommandBot = (a: string, b: string): number => {
  const aParts = a.split('.').map(Number);
  const bParts = b.split('.').map(Number);

  for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
    const aPart = aParts[i] || 0;
    const bPart = bParts[i] || 0;
    if (aPart !== bPart) {
      return aPart - bPart;
    }
  }
  return 0;
};

const ListBotsService = async (): Promise<Bot[]> => {
  const bots = await Bot.findAll({
    order: [["commandBot", "ASC"]],
    include: [
      {
        model: Queue,
        as: "queue",
        attributes: ["id", "name"]
      },
      {
        model: User,
        as: "user",
        attributes: userAttributes,
      }
    ]
  });

  bots.sort((a, b) => compareCommandBot(a.commandBot, b.commandBot));

  return bots;
};

export default ListBotsService;