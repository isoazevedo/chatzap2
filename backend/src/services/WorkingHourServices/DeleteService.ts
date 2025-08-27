import WorkingHour from "../../models/WorkingHour";

const DeleteService = async (id: string | number): Promise<void> => {
  const workingHour = await WorkingHour.findOne({
    where: { id }
  });
  await workingHour.destroy();
};

export default DeleteService;
