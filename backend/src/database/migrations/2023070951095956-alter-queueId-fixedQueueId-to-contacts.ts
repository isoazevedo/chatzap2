import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    // Adiciona a nova coluna fixedQueueId
    return queryInterface.addColumn("Contacts", "fixedQueueId", {
      type: DataTypes.INTEGER,
      references: { model: "Queues", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
      allowNull: true,
      defaultValue: null
    })
    .then(() => {
      // Atualiza os valores de fixedQueueId com os valores existentes de queueId
      return queryInterface.sequelize.query("UPDATE Contacts SET fixedQueueId = queueId");
    })
    .then(() => {
      // Remove a coluna antiga queueId
      return queryInterface.removeColumn("Contacts", "queueId");
    });
  },

  down: (queryInterface: QueryInterface) => {
    // Desfaz as alterações no down
    return queryInterface.addColumn("Contacts", "queueId", {
      type: DataTypes.INTEGER,
      references: { model: "Queues", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "SET NULL",
      allowNull: true,
      defaultValue: null
    })
    .then(() => {
      // Atualiza os valores de queueId com os valores existentes de fixedQueueId
      return queryInterface.sequelize.query("UPDATE Contacts SET queueId = fixedQueueId");
    })
    .then(() => {
      // Remove a nova coluna fixedQueueId
      return queryInterface.removeColumn("Contacts", "fixedQueueId");
    });
  }
};