import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.addColumn("NpsSurveys", "isDeleted", {
      type: DataTypes.BIGINT,
      defaultValue: false,
    });
  },

  down: (queryInterface: QueryInterface) => {
    return queryInterface.removeColumn("NpsSurveys", "isDeleted");
  }
};
