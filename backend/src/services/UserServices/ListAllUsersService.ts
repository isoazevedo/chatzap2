import { Op } from "sequelize";
import Queue from "../../models/Queue";
import User from "../../models/User";

interface Request {
  searchParam?: string;
  pageNumber?: string | number;
}

interface Response {
  users: User[];
}

const ListAllUsersService = async ({

}: Request): Promise<Response> => {
  const whereCondition = {
    id: {[Op.not]:1}
  };
  
  

  const { count, rows: users } = await User.findAndCountAll({
    where: whereCondition,
    attributes: ["name", "id", "email", "profile", "createdAt"],
    order: [["createdAt", "DESC"]],
    include: [
      { model: Queue, as: "queues", attributes: ["id", "name", "color"] }
    ]
  });

 

  return {
    users
  };
};

export default ListAllUsersService;
