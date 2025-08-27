import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up(queryInterface:QueryInterface) {
    return Promise.all([
      queryInterface.addColumn(
        'Queues', // table name
        'timeIdlenessGren', // new field name
        {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 2
        },
      ),
      queryInterface.addColumn(
        'Queues', // table name
        'timeIdlenessYellow', // new field name
        {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 4
        },
      ),
      queryInterface.addColumn(
        'Queues', // table name
        'timeIdlenessOrange', // new field name
        {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 6
        },
      ),
      queryInterface.addColumn(
        'Queues', // table name
        'timeIdlenessRed', // new field name
        {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0
        },
      ),
      queryInterface.addColumn(
        'Queues', // table name
        'timeOpeningGren', // new field name
        {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 5
        },
      ),
      queryInterface.addColumn(
        'Queues', // table name
        'timeOpeningYellow', // new field name
        {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 10
        },
      ),
      queryInterface.addColumn(
        'Queues', // table name
        'timeOpeningOrange', // new field name
        {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 15
        },
      ),
      queryInterface.addColumn(
        'Queues', // table name
        'timeOpeningRed', // new field name
        {
          type: DataTypes.INTEGER,
          allowNull: false,
          defaultValue: 0
        },
      ),

    ]);
  },

  down(queryInterface:QueryInterface) {
    // logic for reverting the changes
    return Promise.all([
      queryInterface.removeColumn('Queues', 'timeIdlenessGren'),
      queryInterface.removeColumn('Queues', 'timeIdlenessYellow'),
      queryInterface.removeColumn('Queues', 'timeIdlenessOrange'),
      queryInterface.removeColumn('Queues', 'timeIdlenessRed'),
      queryInterface.removeColumn('Queues', 'timeOpeningGren'),
      queryInterface.removeColumn('Queues', 'timeOpeningYellow'),
      queryInterface.removeColumn('Queues', 'timeOpeningOrange'),
      queryInterface.removeColumn('Queues', 'timeOpeningRed'),
    ]);
  },
};
