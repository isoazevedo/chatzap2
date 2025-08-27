
import NotWorkingHour from "../../models/NotWorkingHour";


interface Request {
  type: string;
  message:string;
  description: string;
  startHour: Date;
  endHour:Date;
  expedientId: number;

}

const CreateService = async (    {
  type,
  message,
  description,
  startHour,
  endHour,
  expedientId,

}: Request) => {


  const expedient = await NotWorkingHour.create(
    {
      type,
      message,
      description,
      startHour,
      endHour,
      expedientId,
    }
  );
  expedient.reload()
  return expedient;
};

export default CreateService;
