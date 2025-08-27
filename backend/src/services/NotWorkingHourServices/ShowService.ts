import AppError from "../../errors/AppError";
import NotWorkingHour from "../../models/NotWorkingHour";


const ShowService = async (id: string | number): Promise<NotWorkingHour> => {
//console.log("id>>>>>>>>>>>", id)
  const notWorkingHour = await NotWorkingHour.findByPk(id);

  if (!notWorkingHour) {
    throw new AppError("ERR_NO_USER_FOUND", 404);
  }

  return notWorkingHour;
};

export default ShowService;
