import ShowBotsService from "../WhatsappService/ShowBotsService";

const ConstructMenu = async () => {
    const bots = await ShowBotsService();
    let options = "";

    let botsFiltered = [];
    bots.forEach((bot, index) => {
        if (bot.commandBot.indexOf(".") === -1) {
            botsFiltered.push(bot);

        }
    });

    botsFiltered.sort((a, b) => {
        return parseFloat(a.commandBot) - parseFloat(b.commandBot);
    });

    botsFiltered.forEach(bot => {
        options += `*${bot.commandBot.substring(bot.commandBot.lastIndexOf('.') + 1)}* - ${bot.descriptionBot}\n`;
    });
    return options;
}

export { ConstructMenu }