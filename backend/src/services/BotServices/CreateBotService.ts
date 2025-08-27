import * as Yup from "yup";
import AppError from "../../errors/AppError";
import Bot from "../../models/Bot";
import UsersBotList from "../../models/UsersBotList";

interface BotData {
    commandBot: string;
    commandType: string;
    descriptionBot?: string;
    queueId?: number;
    showMessage?: string;
    userId?: number;
    selectedUsers?: any;
}

const CreateBotService = async (botData: BotData): Promise<Bot> => {
    const { commandBot, commandType, descriptionBot, queueId, showMessage, userId, selectedUsers } = botData;

    const botSchema = Yup.object().shape({
        commandBot: Yup.string()
            .required("ERR_BOT_INVALID_COMMAND")
            .test(
                "Check-unique-command",
                "ERR_BOT_COMMAND_ALREADY_EXISTS",
                async value => {
                    if (value) {
                        const botWithSameCommand = await Bot.findOne({
                            where: { commandBot: value}
                        });

                        return !botWithSameCommand;
                    }
                    return false;
                }
            ),
        commandType: Yup.string()
            .required("ERR_BOT_INVALID_TYPE"),

    });

    try {
        await botSchema.validate({ commandBot, commandType, descriptionBot, queueId, showMessage, userId });
    } catch (err: any) {
        throw new AppError(err.message);
    }
    console.log(selectedUsers)

    const bot = await Bot.create(
        {...botData}
        ,
        { include: ["users"] });

       //await bot.$set("users", selectedUsers);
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

export default CreateBotService;
