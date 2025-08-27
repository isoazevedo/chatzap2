import { Op } from "sequelize";
import User from "../../models/User";
import { add } from "date-fns";

interface Request {
  searchParam?: string;
  pageNumber?: string | number;
}

interface Response {
  users: User[];
}

const ListOnlineUsersService = async () => {

  const dateMore = +add(new Date(), {minutes: -10})
  
  const users = await User.findAll({
    where: {
      lastPresence:{[Op.gt]: dateMore},
      tokenVersion:{[Op.gt]: 0},
    },
    attributes: ["name", "id", "email", "profile", "createdAt","allowNoQueue","allowViewCloseTickets","classificationPermission","lastPresence", "tokenVersion", "userStatus" ,"enableSignature", "allowSignature" ],
    order: [["createdAt", "DESC"]],
  });

  console.log("Query Users Online")

  return users
};

export default ListOnlineUsersService;
