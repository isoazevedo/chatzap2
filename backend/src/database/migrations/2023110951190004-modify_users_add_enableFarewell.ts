import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.addColumn("Users", "enableFarewell", {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    });
  },

  down: (queryInterface: QueryInterface) => {
    return queryInterface.removeColumn("Users", "enableFarewell");
  }
};
