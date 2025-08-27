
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
      if (!tableDefinition.dataJson) {
        promises.push(queryInterface.addColumn(
          'Messages',
          'dataJson',
          {
            type: queryInterface.sequelize.Sequelize.JSON,
            allowNull: true,
          },
          {transaction},
        ));
      //console.log("Criado a coluna dataJson na Tabela Messages");
      }else{
      //console.log("Já Existe a coluna dataJson na Tabela Messages");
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
    return queryInterface.removeColumn("Messages", "dataJson");
  }
};