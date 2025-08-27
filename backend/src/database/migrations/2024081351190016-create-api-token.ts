import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.createTable("ApiTokens", 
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
      signature: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "📩 Envio automático:",
      },
      typeToken: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: "sendMessage",
      },
      webhookUrl: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: "",
      },
      webhookToken: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: "",
      },
      configToken: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: "",
      },
      timeOutTicketReOpen: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      ticketSetStatus: {
        type: DataTypes.STRING,
        defaultValue: "closed",
        allowNull: false
      },
      userId: {
        type: DataTypes.INTEGER,
        references: { model: "Users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL"
      },
      queueId: {
        type: DataTypes.INTEGER,
        references: { model: "Queues", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL"
      },
      whatsappId: {
        type: DataTypes.INTEGER,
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
    return queryInterface.dropTable("ApiTokens");
  }
};


