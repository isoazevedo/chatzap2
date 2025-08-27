
import WorkingHour from "../../models/WorkingHour";

interface Request {
  type: string;
  description: string;
  startHour: Date;
  endHour:Date;
  expedientId: number;

}

const CreateService = async (    {
  type,
  description,
  startHour,
  endHour,
  expedientId,

}: Request) => {


  const expedient = await WorkingHour.create(
    {
      type,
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
