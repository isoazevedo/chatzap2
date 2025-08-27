import AppError from "../../errors/AppError";
import ApiToken from "../../models/ApiToken";

const DeleteService = async (id: string | number): Promise<void> => {
  const apiToken = await ApiToken.findOne({
    where: { id }
  });

  if (!apiToken) {
    throw new AppError("ERR_NO_API_TOKEN_FOUND", 404);
  }

  await apiToken.destroy();
};

export default DeleteService;
