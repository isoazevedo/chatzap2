import CategoryClassification from "../../models/CategoryClassification";

const DeleteCategoryClService = async (id: string | number): Promise<void> => {
  const categoryClassification = await CategoryClassification.findOne({
    where: { id }
  });


  await categoryClassification.destroy();
};

export default DeleteCategoryClService;
