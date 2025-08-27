import * as Yup from "yup";
import AppError from "../../errors/AppError";
import CategoryClassification from "../../models/CategoryClassification";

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
          const emailExists = await CategoryClassification.findOne({
            where: { name: value }
          });
          return !emailExists;
        }
      ),
  });

  try {
    await schema.validate({ name });
  } catch (err:any) {
    throw new AppError(err.message);
  }

  const categoryClassification = await CategoryClassification.create(
    {
      name
    }
  );
    categoryClassification.reload()


  return categoryClassification;
};






export default CreateCategoryClService;
