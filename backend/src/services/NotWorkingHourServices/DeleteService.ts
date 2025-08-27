import NotWorkingHour from "../../models/NotWorkingHour";

const DeleteService = async (id: string | number): Promise<void> => {
  const notWorkingHour = await NotWorkingHour.findOne({
    where: { id }
  });
  await notWorkingHour.destroy();
};

export default DeleteService;
