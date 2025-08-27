import AppError from "../../errors/AppError";
import SubCategoryClassification from "../../models/SubCategoryClassification";

const ShowSubCategoryClService = async (id: string | number): Promise<SubCategoryClassification> => {
  const categoryClassification = await SubCategoryClassification.findByPk(id);

  if (!categoryClassification) {
    throw new AppError("ERR_NO_USER_FOUND", 404);
  }

  return categoryClassification;
};

export default ShowSubCategoryClService;
