import * as Yup from "yup";

import AppError from "../../errors/AppError";
import ShowSubCategoryClService from "./ShowSubCategoryClService";

interface CategoryClData {
  name: string;
}

interface Request {
  subCategoryClData: CategoryClData;
  subCategoryClId: string | number;
}

const UpdateSubCategoryClService = async ({
  subCategoryClData,
  subCategoryClId
}: Request) => {
  const subCategoryCl = await ShowSubCategoryClService(subCategoryClId);

  const schema = Yup.object().shape({
    name: Yup.string().min(2),
  });

  const { name } = subCategoryClData;

  try {
    await schema.validate({name});
  } catch (err:any) {
    throw new AppError(err.message);
  }

  await subCategoryCl.update({
    name,
  });


  return subCategoryCl;
};

export default UpdateSubCategoryClService;
