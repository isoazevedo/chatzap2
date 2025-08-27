import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.addColumn("Users", "allowViewCloseTickets", {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "all"
    });
  },

  down: (queryInterface: QueryInterface) => {
    return queryInterface.removeColumn("Users", "allowViewCloseTickets");
  }
};
