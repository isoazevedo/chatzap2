import * as Yup from "yup";
import AppError from "../../errors/AppError";
import  { ShowApiTokenService } from "./ShowService";
import ApiToken from "../../models/ApiToken";

interface Request {
  id: string;
  name: string;
  signature: string;
  typeToken: string;
  webhookUrl?: string;
  webhookToken?: string;  
  configToken?: string;
  timeOutTicketReOpen?: number;
  ticketSetStatus: string;
  userId?: number;
  queueId?: number;
  whatsappId?: number;
}


export let UpdateService = async ({
  id,
  name,
  signature,
  typeToken,
  webhookUrl,
  webhookToken,
  configToken,
  timeOutTicketReOpen,
  ticketSetStatus,
  userId,
  queueId,
  whatsappId

}: Request): Promise<ApiToken> => {

  const apiToken = await ShowApiTokenService(id);

  const schema = Yup.object().shape({
    name: Yup.string()
      .required()
      .min(2)
      .test(
        "Check-name",
        "Este nome já existe, tente com outro nome!",
        async value => {
          if (!value) return false;
          const nameEqual = await ApiToken.findOne({
            where: { id }
          });

          if (nameEqual.name !== name) {
            const nameExists = await ApiToken.findOne({
              where: { name }
            });
            return !nameExists;
          } else
            return true

        }
      ),
    configToken: Yup.string()
      .test(
        "Check-configToken",
        "Este configToken já existe, tente com outro!",
        async value => {
          if (!value) return false;
          const configTokenEqual = await ApiToken.findOne({
            where: { id }
          });

          if (configTokenEqual.configToken !== value) {
            const configTokenExists = await ApiToken.findOne({
              where: { configToken: value }
            });
            return !configTokenExists;
          } else
            return true
        }
      )
  });

  try {
    await schema.validate({ name, configToken });
  } catch (err: any) {
    throw new AppError(err.message);
  }


  await apiToken.update({
    name,
    signature,
    typeToken,
    webhookUrl,
    webhookToken,
    configToken,
    timeOutTicketReOpen,
    ticketSetStatus,
    userId,
    queueId,
    whatsappId
  });

  return apiToken;


};

export default UpdateService;