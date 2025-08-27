import Expedient from "../../models/Expedient";

const DeleteService = async (id: string | number): Promise<void> => {
  const expedient = await Expedient.findOne({
    where: { id }
  });
  await expedient.destroy();
};

export default DeleteService;
