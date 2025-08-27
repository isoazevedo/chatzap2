import AppError from "../../errors/AppError";
import Classification from "../../models/Classification";

const Data = async (id: string | number): Promise<Classification> => {
  const data = await Classification.findByPk(id);

  if (!data) {
    throw new AppError("ERR_NO_USER_FOUND", 404);
  }

  return data;
};

export default Data;
