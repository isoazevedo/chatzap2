import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.addColumn("Whatsapps", "webhookLimitMinutes", {
      type: DataTypes.INTEGER,
      defaultValue: 5,
    });
  },

  down: (queryInterface: QueryInterface) => {
    return queryInterface.removeColumn("Whatsapps", "webhookLimitMinutes");
  }
};