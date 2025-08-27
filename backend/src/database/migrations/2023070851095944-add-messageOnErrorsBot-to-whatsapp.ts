import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.addColumn("Whatsapps", "messageOnErrorsBot", {
      type: DataTypes.STRING,
      defaultValue: "*Atendente virtual* desabilitado devido a tentativas incorretas digite # para ver as opções novamente.",
    });
  },

  down: (queryInterface: QueryInterface) => {
    return queryInterface.removeColumn("Whatsapps", "messageOnErrorsBot");
  }
};