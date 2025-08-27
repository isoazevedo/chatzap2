import CategoryClassification from "../../models/CategoryClassification";

interface Request {
  searchParam?: string;
  pageNumber?: string | number;
}

interface Response {
  categoryClassifications: CategoryClassification[];
  count:number
}

const ListAllCategoryClsService = async ({

}: Request): Promise<Response> => {
  const whereCondition = {
   
  };
  
  

  const { count, rows: categoryClassifications } = await CategoryClassification.findAndCountAll({
    where: whereCondition,
    order: [["name", "DESC"]],
  });

 

  return {
    categoryClassifications, count
  };
};

export default ListAllCategoryClsService;
