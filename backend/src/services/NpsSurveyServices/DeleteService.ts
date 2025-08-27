import NpsSurvey from "../../models/NpsSurvey";
import Ticket from "../../models/Ticket";
import AppError from "../../errors/AppError";
import User from "../../models/User";

const DeleteService = async (id: string | number): Promise<void> => {


  try {
    await Ticket.destroy({
      where: {
        status: 'npsOpen'
      }
    })
    const npsSurvey = await NpsSurvey.findOne({
      where: { id }
    });
    await npsSurvey.update({isDeleted:true});
    await User.update({npsSurveyId:null},{where:{
      npsSurveyId:id
    }}) 
    
  } catch (error) {
    throw new AppError("Não foi possível deletar");
  }
}
export default DeleteService;
