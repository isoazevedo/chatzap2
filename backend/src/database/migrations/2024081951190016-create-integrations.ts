import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.createTable("Integrations", 
    { 
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        onUpdate: "CASCADE",
        onDelete: "CASCADE"
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false
      },
      apiUrl: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: "",
      },
      apiToken: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: "",
      },
      integrationType: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "api"
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: ""
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false
      }

    });
  },

  down: (queryInterface: QueryInterface) => {
    return queryInterface.dropTable("Integrations");
  }
};


