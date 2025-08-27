import { Op } from 'sequelize';
import Message from "../../../models/Message";
import { getIO } from "../../../libs/socket";

const MarkDeleteWhatsAppMessage = async ( from:any, timestamp?: any, msgId?: string ): Promise<Message> => {

  from = from.replace('@c.us','').replace('@s.whatsapp.net','')

    
  if(msgId){
    
    const messages = await Message.findAll({ 
      where: {

        id: {
          [Op.like]: `%${msgId}%`
        }        
      }
    });
    try {
      const messageToUpdate = await Message.findOne({

        where: {
          id: {
            [Op.like]: `%${messages[0].id}%`
          }
        },
        include: [
          "contact",
          {
            model: Message,
            as: "quotedMsg",
            include: ["contact"]
          }
        ]
      });
      
      if (messageToUpdate) {
        await messageToUpdate.update({ isDeleted: true });
    
        const io = getIO();
        io.to(messageToUpdate.ticketId.toString()).emit(`appMessage-${messageToUpdate}`, {
          action: "update",
          message: messageToUpdate
        });
    
      }
    
    } catch (err) {
    // console.log("Erro ao tentar marcar a mensagem com excluída")
    
    }
    
       return timestamp;
     };

    }  







export default MarkDeleteWhatsAppMessage;