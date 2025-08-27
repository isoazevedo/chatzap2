import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.addColumn("Whatsapps", "countMaxMsgReturnWebhook", {
      type: DataTypes.INTEGER,
      defaultValue: 3,
    });
  },

  down: (queryInterface: QueryInterface) => {
    return queryInterface.removeColumn("Whatsapps", "countMaxMsgReturnWebhook");
  }
};