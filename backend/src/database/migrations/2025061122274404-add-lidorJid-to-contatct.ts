
import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.addColumn("Contacts", "lidOrJid", {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: "jid"
    });
  },

  down: (queryInterface: QueryInterface) => {
    return queryInterface.removeColumn("Contacts", "lidOrJid");
  }
};
