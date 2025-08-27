import AppError from "../../errors/AppError";
import NpsOption from "../../models/NpsOption";


const ShowService = async (id: string | number): Promise<NpsOption> => {
//console.log("id>>>>>>>>>>>", id)
  const npsOption = await NpsOption.findByPk(id);

  if (!npsOption) {
    throw new AppError("ERR_NO_USER_FOUND", 404);
  }

  return npsOption;
};

export default ShowService;
