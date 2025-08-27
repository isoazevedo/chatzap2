import { QueryInterface } from "sequelize";
import { hash } from "bcryptjs";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    const [results] = await queryInterface.sequelize.query(
      `SELECT * FROM \`Users\` WHERE \`email\` = 'admin@eassystems.com.br'`
    );

    if (results.length === 0) {
      // Se DEFAULT_PASSWORD estiver definido no .env, hashear a senha
      let passwordHash: string;
      if (process.env.DEFAULT_PASSWORD) {
        passwordHash = await hash(process.env.DEFAULT_PASSWORD, 8);
      } else {
        passwordHash = "$2a$08$WaEmpmFDD/XkDqorkpQ42eUZozOqRCPkPcTkmHHMyuTGUOkI8dHsq";
      }

      return queryInterface.bulkInsert(
        "Users",
        [
          {
            name: "Administrador",
            email: "admin@eassystems.com.br",
            passwordHash: passwordHash,
            profile: "admin",
            tokenVersion: 0,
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
    return queryInterface.bulkDelete("Users", {});
  }
};
