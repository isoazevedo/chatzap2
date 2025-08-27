import NpsResult from "../../models/NpsResult";


const DeleteService = async (id: string | number): Promise<void> => {
  const npsResult = await NpsResult.findOne({
    where: { id }
  });


  await npsResult.destroy();
};

export default DeleteService;
