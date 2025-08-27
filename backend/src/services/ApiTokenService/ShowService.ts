import AppError from "../../errors/AppError";
import User from "../../models/User";
import Queue from "../../models/Queue";
import Whatsapp from "../../models/Whatsapp";
import ApiToken from "../../models/ApiToken";
import { Op } from "sequelize";

export const ShowApiTokenService = async (id: string | number): Promise<ApiToken> => {
  const apiToken = await ApiToken.findOne({
    where:{ 
      [Op.or]:[
        {id},
        {configToken:id}
      ]
    },
    include: [
      { model: Whatsapp, as: "whatsapp", attributes: ["id", "name", "status"] },
      {model: Queue, as: "queue", attributes: ["name","id"]},
      {model: User, as: "user", attributes: ["name","id"]}
    ]
  });

  if (!apiToken) {
    throw new AppError("ERR_NO_API_TOKEN_FOUND", 404);
  }

  return apiToken;
};

