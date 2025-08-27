
import AppError from "../../errors/AppError";
import ApiToken from "../../models/ApiToken";
import * as Yup from "yup";
import Integration from "../../models/Integration";
interface Request {
  name: string;
  apiUrl: string;
  apiToken: string;
  integrationType: string;
  message: string;
}



export let CreateService = async ({
  name,
  apiUrl,
  apiToken,
  integrationType,
  message
}: Request): Promise<Integration> => {


console.log("integrationType >>", integrationType);



  const schema = Yup.object().shape({
    name: Yup.string()
      .required()
      .min(2)
      .test(
        "Check-name",
        "Este nome já existe, tente com outro nome!",
        async value => {
          if (!value) return false;
          const nameExists = await Integration.findOne({
            where: { name}
          });
          return !nameExists;
        }
      )
  });

  try {
    await schema.validate({ name });
  } catch (err: any) {
    throw new AppError(err.message);
  }





  const {id} = await Integration.create({
      name,
      apiUrl,
      apiToken,
      integrationType,
      message
    }
  );

  const integration = await Integration.findByPk(id,
    {
     // attributes:["name"]
    }
  )


  return integration;
};




