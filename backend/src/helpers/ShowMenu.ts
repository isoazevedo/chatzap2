import Bot from "../models/Bot";

const ShowMenu = (pattern: string, bots: Bot[]) => {
    const array_pattern = pattern.split('.');
    let final_pattern = '^';
    array_pattern.forEach(element => {
        final_pattern += element + '\.';
    });
    final_pattern += '[0-9]{1,2}$';
    let showMenu = '\n';
    let botsFiltered = [];
        bots.forEach(bot => {
          if(bot.commandBot.match(final_pattern)?.length == 1){
            botsFiltered.push(bot);
          }
        });
        botsFiltered.sort((a, b) => {
          return parseFloat(a.commandBot.replace( `${pattern}.`, '')) - parseFloat(b.commandBot.replace( `${pattern}.`, ''));
        });
        botsFiltered.forEach(bot => {
          showMenu += `*${bot.commandBot.substring(bot.commandBot.lastIndexOf('.') + 1)}* - ${bot.descriptionBot}\n`;
      });
    return showMenu;
}

export default ShowMenu;