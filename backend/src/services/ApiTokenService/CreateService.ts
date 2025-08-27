import AppError from "../../errors/AppError";
import ApiToken from "../../models/ApiToken";
import * as Yup from "yup";
interface Request {
  name: string;
  signature: string;
  typeToken: string;
  webhookUrl?:string;
  webhookToken?:string;
  configToken?:string;
  timeOutTicketReOpen?: number;
  ticketSetStatus: string;
  userId?: number;
  queueId?: number;
  whatsappId?: number;
}



export let CreateService = async ({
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
  whatsappId}: Request): Promise<ApiToken> => {





  const schema = Yup.object().shape({
    name: Yup.string()
      .required()
      .min(2)
      .test(
        "Check-name",
        "Este nome já existe, tente com outro nome!",
        async value => {
          if (!value) return false;
          const nameExists = await ApiToken.findOne({
            where: { name}
          });
          return !nameExists;
        }
      ),
    configToken: Yup.string()
      .test(
        "Check-configToken",
        "Este configToken já existe, tente com outro configToken!",
        async value => {
          if (!value) return true;
          const configTokenExists = await ApiToken.findOne({
            where: { configToken }
          });
          return !configTokenExists;
        }
      )
  });

  try {
    await schema.validate({ name });
  } catch (err: any) {
    throw new AppError(err.message);
  }





  const {id} = await ApiToken.create({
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
      whatsappId,
    }
  );

  const apiToken = await ApiToken.findByPk(id,
    {
     // attributes:["name"]
    }
  )


  return apiToken;
};