import AppError from "../../errors/AppError";
import WorkingHour from "../../models/WorkingHour";


const ShowService = async (id: string | number): Promise<WorkingHour> => {
//console.log("id>>>>>>>>>>>", id)
  const workingHour = await WorkingHour.findByPk(id);

  if (!workingHour) {
    throw new AppError("ERR_NO_USER_FOUND", 404);
  }

  return workingHour;
};

export default ShowService;
