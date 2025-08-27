import { QueryInterface } from "sequelize";
import { hash, compare } from "bcryptjs";
module.exports = {
  up: async (queryInterface: QueryInterface) => {
    if (process.env.DEV === "migrationDev") {
      return Promise.all([
        queryInterface.bulkInsert(
          "Whatsapps",
          [
            {
              name: "Whatsapp Padrão",
              qrcode: "",
              status: "DISCONNECTED",
              battery: "",
              plugged: false,
              isDefault: true,
              greetingMessage: "Olá, seja bem-vindo(a)! Como posso ajudar?",
              farewellMessage: "Obrigado pelo contato! Tenha um ótimo dia!",
              isMultidevice: true,
              lib: "baileys",
              callReturnMessage: "*Mensagem Automática:*\nAs chamadas de voz e vídeo estão desabilitas para esse WhatsApp, favor enviar uma mensagem de texto. Obrigado",
              callEnabled: false,
              retries: 0,
              countErrorsBot: 3,
              countMaxMsgReturnWebhook: 3,
              webhookLimitMinutes: 25,
              webhookLimitHours: 0,
              messageOnErrorsBot: "*Atendente virtual* desabilitado devido a tentativas incorretas digite # para ver as opções novamente.",
              createdAt: new Date(),
              updatedAt: new Date()
            }
          ],
          {}
        ),

        queryInterface.bulkInsert(
          "Queues",
          [
            {
              name: "Fila Padrão",
              color: "#2196f3",
              greetingMessage: "Olá! Bem-vindo ao nosso atendimento. Como posso ajudar?",
              timeIdlenessGren: 2,
              timeIdlenessYellow: 4,
              timeIdlenessOrange: 6,
              timeIdlenessRed: 0,
              timeOpeningGren: 5,
              timeOpeningYellow: 10,
              timeOpeningOrange: 15,
              timeOpeningRed: 0,
              createdAt: new Date(),
              updatedAt: new Date()
            }
          ],
          {}
        ),

        queryInterface.bulkInsert(
          "WhatsappQueues",
          [
            {
              whatsappId: 1, // ID do Whatsapp Padrão
              queueId: 1,    // ID da Fila Padrão
              createdAt: new Date(),
              updatedAt: new Date()
            }
          ],
          {}
        ),
        queryInterface.bulkInsert(
          "Users",
          [
            {
              name: "dev",
              email: "dev@dev.com",
              passwordHash: await hash("dev", 8),
              profile: "admin",
              tokenVersion: 0,
              whatsappId: 1,
              createdAt: new Date(),
              updatedAt: new Date()
            }
          ],
          {}
        ),
        queryInterface.bulkInsert(
          "UserQueues",
          [
            {
              userId: 1,    // ID do usuário dev
              queueId: 1,   // ID da Fila Padrão
              createdAt: new Date(),
              updatedAt: new Date()
            }
          ],
          {}
        )
      ]);

    }
  },

  down: (queryInterface: QueryInterface) => {
    return Promise.all([
      queryInterface.bulkDelete("Whatsapps", {}),
      queryInterface.bulkDelete("Queues", {}),
      queryInterface.bulkDelete("OutraTabela", {})
    ]);
  }
};
