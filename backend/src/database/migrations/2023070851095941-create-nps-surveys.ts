
import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: (queryInterface: QueryInterface) => {
    return queryInterface.createTable("NpsSurveys", {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      name: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      msgReqParticipation: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      msgThankNotParticipation: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      msgReqPoints: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      msgReqComments: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      msgThankParticipation: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      msgUnreportedClosed: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      timeEndOfNotResponse: {
        type: DataTypes.INTEGER,
        allowNull: true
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
    return queryInterface.dropTable("NpsSurveys");
  }
};
