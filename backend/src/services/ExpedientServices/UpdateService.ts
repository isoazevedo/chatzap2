import * as Yup from "yup";
import AppError from "../../errors/AppError";
import ShowService from "./ShowService";

interface ExpedientData {
  name: string;
  message: string;

}

interface Request {
  expedientData: ExpedientData;
  expedientId: string | number;
}

const UpdateService = async ({
  expedientData,
  expedientId
}: Request) => {
  const expedient = await ShowService(expedientId);

  const schema = Yup.object().shape({
    description: Yup.string().min(2),
  });

  const {
    name,
    message,
  } = expedientData;

  try {
    await schema.validate({ name });
  } catch (err: any) {
    throw new AppError(err.message);
  }

  await expedient.update({
    name,
    message,
  });


  return expedient;
};

export default UpdateService;
