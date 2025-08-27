-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_messageLogs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "messageType" TEXT NOT NULL,
    "jsonValue" TEXT NOT NULL,
    "logLevel" TEXT NOT NULL,
    "whatsappId" INTEGER NOT NULL,
    "ticketId" INTEGER NOT NULL DEFAULT 0,
    "ticketUuid" TEXT NOT NULL DEFAULT '',
    "remoteJid" TEXT NOT NULL,
    "fromMe" BOOLEAN NOT NULL,
    "messageId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "timeInProcess" INTEGER NOT NULL DEFAULT 0,
    "logInfo" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_messageLogs" ("body", "createdAt", "fromMe", "id", "jsonValue", "logLevel", "messageId", "messageType", "remoteJid", "ticketId", "ticketUuid", "timeInProcess", "updatedAt", "whatsappId") SELECT "body", "createdAt", "fromMe", "id", "jsonValue", "logLevel", "messageId", "messageType", "remoteJid", "ticketId", "ticketUuid", "timeInProcess", "updatedAt", "whatsappId" FROM "messageLogs";
DROP TABLE "messageLogs";
ALTER TABLE "new_messageLogs" RENAME TO "messageLogs";
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;
