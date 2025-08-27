import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  /**
   * @description Up.
   * @param {QueryInterface} queryInterface
   * @return Promise<void>
   */
  up: async (queryInterface) => {
    const tableDefinition =  await queryInterface.describeTable('Messages');
    const promises = [];

    return queryInterface.sequelize.transaction((transaction) => {
      if (!tableDefinition.remoteJid) {
        promises.push(queryInterface.addColumn(
          'Messages',
          'remoteJid',
          {
            type: queryInterface.sequelize.Sequelize.TEXT,
            allowNull: true,
          },
          {transaction},
        ));
      //console.log("Criado a coluna remoteJid na Tabela Messages");
      }else{
      //console.log("Já Existe a coluna remoteJid na Tabela Messages");
      }
      

    
      return Promise.all(promises);
    });
  },
  /**
   * @description Down.
   * @param {QueryInterface} queryInterface
   * @return Promise<void>
   */
    down: (queryInterface: QueryInterface) => {
    return queryInterface.removeColumn("Messages", "remoteJid");
  }
};