import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.addColumn("UsersBotLists", "limiteTickets", {
      type: DataTypes.INTEGER,
      defaultValue: 1000,
    });
  },

  down: (queryInterface: QueryInterface) => {
    return queryInterface.removeColumn("UsersBotLists", "limiteTickets");
  }
};
