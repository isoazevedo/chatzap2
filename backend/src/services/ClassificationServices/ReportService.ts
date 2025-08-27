import { Op } from "sequelize";
import Classification from "../../models/Classification";
import Queue from "../../models/Queue";
import User, { userAttributes } from "../../models/User";
import Whatsapp from "../../models/Whatsapp";
import SubCategoryClassification from "../../models/SubCategoryClassification";
import CategoryClassification from "../../models/CategoryClassification";
import Contact from "../../models/Contact";
import Ticket from "../../models/Ticket";

interface Request {
  filterParams?: any;
}



const ReportService = async ({
  filterParams
}: Request) => {

  //console.log(filterParams)
  let { initialDate, finalDate, userId, queueId } = filterParams

  const startedDate = new Date(initialDate);
  const endDate = new Date(finalDate);
  let whereCondition = {}

  if (userId !== '-1') {
    whereCondition = {
      updatedAt: { [Op.between]: [startedDate, endDate] },
      userId
    };
  }
  else
    if (queueId !== '-1') {
      whereCondition = {
        updatedAt: { [Op.between]: [startedDate, endDate] },
        queueId,
      };
    } else
      if (queueId !== '-1' && userId !== '-1') {
        whereCondition = {
          updatedAt: { [Op.between]: [startedDate, endDate] },
          queueId,
          userId
        };
      }
      else {
        whereCondition = {
          updatedAt: { [Op.between]: [startedDate, endDate] },
        };
      }




  const classifications = await Classification.findAll({
    where: whereCondition,
    order: [["updatedAt", "DESC"]],
    include: [
      { model: Ticket, as: "ticket", attributes: ["id", "uuid"] },
      { model: Contact, as: "contact", attributes: ["id", "name", "number"] },
      { model: Queue, as: "queue", attributes: ["id", "name"] },
      { model: User, as: "user", attributes: userAttributes },
      { model: Whatsapp, as: "whatsapp", attributes: ["id", "name"] },
      { model: SubCategoryClassification, as: "subCategoryClassification", attributes: ["id", "name"] },
      { model: CategoryClassification, as: "categoryClassification", attributes: ["id", "name"] },
    ]
  });


  const reportData = { classifications }
  //console.log(JSON.stringify(reportData, null, 2))
  return {
    reportData
  };
};

export default ReportService;
