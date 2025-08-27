import * as Yup from "yup";
import AppError from "../../errors/AppError";
import Bot from "../../models/Bot";
import ShowBotService from "./ShowBotService";
import UsersBotList from "../../models/UsersBotList";

interface BotData {
    commandBot: string;
    commandType: string;
    descriptionBot?: string;
    queueId?: number;
    showMessage?: string;
    userId?: number;
    selectedUsers?:any;
}

const UpdateBotService = async (
    botId: number | string,
    botData: BotData
): Promise<Bot> => {
    const { commandBot, commandType, descriptionBot, queueId, showMessage, userId, selectedUsers } = botData;
  //console.log('botData => ', botData);
    const botSchema = Yup.object().shape({
        commandBot: Yup.string()
            .required("ERR_BOT_INVALID_COMMAND"),
        commandType: Yup.string()
            .required("ERR_BOT_INVALID_TYPE"),
        //queueId: Yup.number().default(null),
        showMessage: Yup.string(),
        //userId: Yup.number().default(null)

    });

    try {
        await botSchema.validate({ commandBot, commandType, descriptionBot, queueId, showMessage, userId });
    } catch (err:any) {
        throw new AppError(err.message);
    }

    const bot = await ShowBotService(botId);

    await bot.update(botData);

    await UsersBotList.destroy({where:{
        botId:bot.id
    }})
    if(selectedUsers?.length){
        for await (const user of selectedUsers) {
            await UsersBotList.create({
                botId:bot.id,
                userId: user.id,
                limiteTickets:user.limiteTickets
            })
        }
       }


    await bot.reload();

    return bot;
};

export default UpdateBotService;
