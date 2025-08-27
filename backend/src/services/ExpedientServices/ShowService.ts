import AppError from "../../errors/AppError";
import Expedient from "../../models/Expedient";


const ShowService = async (id: string | number): Promise<Expedient> => {
//console.log("id>>>>>>>>>>>", id)
  const expedient = await Expedient.findByPk(id);

  if (!expedient) {
    throw new AppError("ERR_NO_USER_FOUND", 404);
  }

  return expedient;
};

export default ShowService;
