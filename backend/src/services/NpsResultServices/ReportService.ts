import { Op } from "sequelize";
import Queue from "../../models/Queue";
import User, { userAttributes } from "../../models/User";
import Contact from "../../models/Contact";
import Ticket from "../../models/Ticket";
import NpsResult from "../../models/NpsResult";

interface Request {
  filterParams?: any;
}



const ReportNpsService = async ({
  filterParams
}: Request) => {

  //console.log(filterParams)
  let { initialDate, finalDate, userId, queueId, npsSurveyId } = filterParams

  const startedDate = new Date(initialDate);
  const endDate = new Date(finalDate);
  let whereCondition = {}

  userId === '-1' ? userId = {[Op.gt]:0} : userId
  queueId === '-1' ? queueId = {[Op.gt]:0} : queueId
  npsSurveyId === '-1' ? npsSurveyId = {[Op.gt]:0} : npsSurveyId


    whereCondition = {
      createdAt: { [Op.between]: [startedDate, endDate] },
      userId,
      queueId,
      npsSurveyId
    };
  
  const npsResults  = await NpsResult.findAll({
    where: {...whereCondition},
    order: [["command", "DESC"]],
    include: [
      { model: Ticket, as: "ticket", attributes: ["id", "uuid"] },
      { model: Contact, as: "contact", attributes: ["id", "name","number"] },
      { model: Queue, as: "queue", attributes: ["id", "name"] },
      { model: User, as: "user",  attributes: userAttributes },
    ] 
  });
  

  const reportData = {npsResults}
  //console.log(JSON.stringify(reportData, null, 2))
  return {
    reportData
  };
};

export default ReportNpsService;
