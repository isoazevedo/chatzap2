import Classification from "../../models/Classification";

const Delete = async (id: string | number): Promise<void> => {
  const data = await Classification.findOne({
    where: { id }
  });


  await data.destroy();
};

export default Delete;
