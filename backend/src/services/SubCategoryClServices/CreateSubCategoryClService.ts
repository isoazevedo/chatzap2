import * as Yup from "yup";
import AppError from "../../errors/AppError";
import SubCategoryClassification from "../../models/SubCategoryClassification";

interface Request {
  name: string;
}

const CreateCategoryClService = async ({
  name

}: Request) => {
  const schema = Yup.object().shape({
    name: Yup
    .string()
    .required()
    .min(2)
    .test(
        "Check-Name",
        "An user with this name already exists.",
        async value => {
          if (!value) return false;
          const name = await SubCategoryClassification.findOne({
            where: { name: value }
          });
          return !name;
        }
      ),
  });

  try {
    await schema.validate({ name });
  } catch (err:any) {
    throw new AppError(err.message);
  }

  const subCategoryClassification = await SubCategoryClassification.create(
    {
      name
    }
  );
    subCategoryClassification.reload()


  return subCategoryClassification;
};

export default CreateCategoryClService;
