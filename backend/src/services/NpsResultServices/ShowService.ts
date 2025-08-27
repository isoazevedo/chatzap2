import AppError from "../../errors/AppError";
import NpsResult from "../../models/NpsResult";

const ShowService = async (id: string | number): Promise<NpsResult> => {
//console.log("id>>>>>>>>>>>", id)
  const npsResult = await NpsResult.findByPk(id);

  if (!npsResult) {
    throw new AppError("ERR_NO_USER_FOUND", 404);
  }

  return npsResult;
};

export default ShowService;
