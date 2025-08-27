import AppError from "../../../errors/AppError";
import GetDefaultWhatsApp from "../../../helpers/GetDefaultWhatsApp";
import { ValidateContactNumber } from "../../../helpers/Validates";
import { getWbotBaileys } from "../../../libs/baileys/wbot";
import Whatsapp from "../../../models/Whatsapp";

const CheckContactNumber = async (number: string, whatsappId=null): Promise<{ jid: string | null, lid: string | null }> => {
  let wbot
  if(whatsappId){
    wbot = getWbotBaileys(whatsappId)

  }else{
    let defaultWhatsapp = await GetDefaultWhatsApp();

    if(!defaultWhatsapp){
      defaultWhatsapp = await Whatsapp.findOne({
        where: {
          status: "CONNECTED"
        }
      })
      if(!defaultWhatsapp){
        throw new AppError("Erro na conexão do Whatsapp");
      }
    }

    try {
      wbot = getWbotBaileys(defaultWhatsapp.id);

    } catch (error) {
      throw new AppError("Erro na conexão do Whatsapp");

    }
  }

  try {


      const numberValidated = ValidateContactNumber(number)
     const [result] = await wbot.onWhatsApp(`${numberValidated}@s.whatsapp.net`);
  
     if (!result.exists) {
       throw new AppError("invalidNumber");
     }
 
     // Garante que lid e jid sejam retornados corretamente, mesmo se algum deles não existir
     const jid = result?.jid ? result.jid.split('@')[0] : null;
     const lid = result?.lid ? result.lid.toString().split('@')[0] : null;
     return { jid, lid }; 
    }



   catch (error) {
    

    throw new AppError("O numero que você esta tentando adicionar, não possui Whatsapp !!!");

  }


};

export default CheckContactNumber;
