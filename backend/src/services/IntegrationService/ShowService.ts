import AppError from "../../errors/AppError";
import Integration from "../../models/Integration";

export const ShowIntegrationService = async (id: string | number): Promise<Integration> => {
  const integration = await Integration.findByPk(id);

  if (!integration) {
    throw new AppError("ERR_NO_INTEGRATION_FOUND", 404);
  }

  return integration;
};

