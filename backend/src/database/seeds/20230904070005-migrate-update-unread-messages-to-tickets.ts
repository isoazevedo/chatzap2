import { QueryInterface } from "sequelize";
  
module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Aqui você pode adicionar as colunas que deseja atualizar
    const columnsToUpdate = [
      { id: 1, name: 'Novo Nome 1' },
    ];

    // Itera sobre cada objeto da array e executa uma consulta para atualizar a coluna
    for (const column of columnsToUpdate) {
      await queryInterface.sequelize.query(`
        UPDATE Tickets
        SET unreadMessages = 0
        WHERE unreadMessages != 0
      `);
    }
  },

  down: async (queryInterface, Sequelize) => {
    // A lógica para reverter as alterações, caso necessário, vai aqui
  }
};
