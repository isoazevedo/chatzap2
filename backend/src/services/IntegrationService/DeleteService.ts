import AppError from "../../errors/AppError";
import Integration from "../../models/Integration";

const DeleteService = async (id: string | number): Promise<void> => {
  const integration = await Integration.findOne({
    where: { id }
  });

  if (!integration) {
    throw new AppError("ERR_NO_API_TOKEN_FOUND", 404);
  }

  await integration.destroy();
};

export default DeleteService;
