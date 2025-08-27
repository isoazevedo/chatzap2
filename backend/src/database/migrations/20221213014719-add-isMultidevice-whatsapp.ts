import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  /**
   * @description Up.
   * @param {QueryInterface} queryInterface
   * @return Promise<void>
   */
  up: async (queryInterface) => {
    const tableDefinition =  await queryInterface.describeTable('Whatsapps');
    const promises = [];

    return queryInterface.sequelize.transaction((transaction) => {
      if (!tableDefinition.isMultidevice) {
        promises.push(queryInterface.addColumn(
          'Whatsapps',
          'isMultidevice',
          {
            type: queryInterface.sequelize.Sequelize.BOOLEAN,
            allowNull: true,
            defaultValue: true
          },
          {transaction},
        ));
      //console.log("Criado a coluna isMultidevice na Tabela Whatsapps");
      }else{
      //console.log("Já Existe a coluna isMultidevice na Tabela Whatsapps");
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
    return queryInterface.removeColumn("Whatsapps", "isMultidevice");
  }
};