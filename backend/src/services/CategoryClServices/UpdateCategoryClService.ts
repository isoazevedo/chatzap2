import * as Yup from "yup";

import AppError from "../../errors/AppError";
import ShowCategoryClService from "./ShowCategoryClService";

interface CategoryClData {
  name: string;
}

interface Request {
  categoryClData: CategoryClData;
  categoryClId: string | number;
}

const UpdateCategoryClService = async ({
  categoryClData,
  categoryClId
}: Request) => {
  const categoryCl = await ShowCategoryClService(categoryClId);

  const schema = Yup.object().shape({
    name: Yup.string().min(2),
  });

  const { name } = categoryClData;

  try {
    await schema.validate({name});
  } catch (err:any) {
    throw new AppError(err.message);
  }

  await categoryCl.update({
    name,
  });


  return categoryCl;
};

export default UpdateCategoryClService;
