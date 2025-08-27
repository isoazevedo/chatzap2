import { QueryInterface } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const [results] = await queryInterface.sequelize.query(
      `SELECT * FROM Settings WHERE \`key\` = 'userCreation'`
    );

    if (results.length === 0) {
      return queryInterface.bulkInsert(
        "Settings",
        [
          {
            key: "userCreation",
            value: "enabled",
            createdAt: new Date(),
            updatedAt: new Date()
          }
        ],
        {}
      );
    }

    return Promise.resolve();
  },

  down: (queryInterface: QueryInterface) => {
    return queryInterface.bulkDelete("Settings", {});
  }
};
