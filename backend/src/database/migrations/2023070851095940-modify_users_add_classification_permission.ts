import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.addColumn("Users", "classificationPermission", {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "disabled" // required //optional // disabled
    });
  },

  down: (queryInterface: QueryInterface) => {
    return queryInterface.removeColumn("Users", "classificationPermission");
  }
};
