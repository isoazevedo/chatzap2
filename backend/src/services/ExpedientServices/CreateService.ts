
import Expedient from "../../models/Expedient";

interface Request {
  name: string;
  message: string;
}

const CreateService = async (    {
  name,
  message,

}: Request) => {


  const expedient = await Expedient.create(
    {
      name,
      message,
    }
  );
  expedient.reload()
  return expedient;
};

export default CreateService;
