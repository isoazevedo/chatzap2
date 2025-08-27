import { QueryInterface } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    // Primeiro, criamos uma tabela temporária com os registros únicos
    await queryInterface.sequelize.query(`
      CREATE TEMPORARY TABLE temp_classifications AS
      SELECT MIN(id) as id
      FROM Classifications
      GROUP BY ticketId;
    `);

    // Depois, removemos todos os registros que não estão na tabela temporária
    await queryInterface.sequelize.query(`
      DELETE FROM Classifications
      WHERE id NOT IN (SELECT id FROM temp_classifications);
    `);

    // Por fim, removemos a tabela temporária
    await queryInterface.sequelize.query(`
      DROP TEMPORARY TABLE IF EXISTS temp_classifications;
    `);
  },

  down: async () => {
    // Não é possível reverter a remoção de duplicatas
    console.log("Não é possível reverter esta migration");
  }
};
