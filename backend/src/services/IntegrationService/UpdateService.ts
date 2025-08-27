import * as Yup from "yup";
import AppError from "../../errors/AppError";
import  { ShowIntegrationService } from "./ShowService";
import Integration from "../../models/Integration";

interface Request {
  id: string;
  name: string;
  apiUrl: string;
  apiToken: string;
  integrationType: string;
  message: string;
}


export let UpdateService = async ({
  id,
  name,
  apiUrl,
  apiToken,
  integrationType,
  message

}: Request): Promise<Integration> => {

  const integration = await ShowIntegrationService(id);

  const schema = Yup.object().shape({
    name: Yup.string()
      .required()
      .min(2)
      .test(
        "Check-name",
        "Este nome já existe, tente com outro nome!",
        async value => {
          if (!value) return false;
          const nameEqual = await Integration.findOne({
            where: { id }
          });

          if (nameEqual.name !== name) {
            const nameExists = await Integration.findOne({
              where: { name }
            });
            return !nameExists;
          } else
            return true

        }
      )
  });

  try {
    await schema.validate({ name });
  } catch (err: any) {
    throw new AppError(err.message);
  }


  await integration.update({
    name,
    apiUrl,
    apiToken,
    integrationType,
    message
  });

  return integration;


};

export default UpdateService;
