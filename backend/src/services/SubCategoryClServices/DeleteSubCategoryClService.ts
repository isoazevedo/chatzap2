import SubCategoryClassification from "../../models/SubCategoryClassification";

const DeleteCategoryClService = async (id: string | number): Promise<void> => {
  const subCategoryClassification = await SubCategoryClassification.findOne({
    where: { id }
  });


  await subCategoryClassification.destroy();
};

export default DeleteCategoryClService;
