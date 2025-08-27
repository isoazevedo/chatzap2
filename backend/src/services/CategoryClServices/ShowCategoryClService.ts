import AppError from "../../errors/AppError";
import CategoryClassification from "../../models/CategoryClassification";

const ShowCategoryClService = async (id: string | number): Promise<CategoryClassification> => {
//console.log("id>>>>>>>>>>>", id)
  const categoryClassification = await CategoryClassification.findByPk(id);

  if (!categoryClassification) {
    throw new AppError("ERR_NO_USER_FOUND", 404);
  }

  return categoryClassification;
};

export default ShowCategoryClService;
