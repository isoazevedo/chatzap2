import { QueryInterface } from "sequelize";
  
module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Aqui você pode adicionar as colunas que deseja atualizar

  },

  down: async (queryInterface, Sequelize) => {

    const columnsToUpdate = [
      { fixedQueueId: null },
    ];

    // Itera sobre cada objeto da array e executa uma consulta para atualizar a coluna

      await queryInterface.sequelize.query(`
        UPDATE Contacts
        SET fixedQueueId = null
      `);
    // A lógica para reverter as alterações, caso necessário, vai aqui
  }
};
