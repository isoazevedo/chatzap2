/*
  Warnings:

  - Added the required column `body` to the `messageLogs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fromMe` to the `messageLogs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `jsonValue` to the `messageLogs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `logLevel` to the `messageLogs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `messageId` to the `messageLogs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `remoteJid` to the `messageLogs` table without a default value. This is not possible if the table is not empty.
  - Added the required column `whatsappId` to the `messageLogs` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_messageLogs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "messageType" TEXT NOT NULL,
    "jsonValue" TEXT NOT NULL,
    "logLevel" TEXT NOT NULL,
    "whatsappId" INTEGER NOT NULL,
    "remoteJid" TEXT NOT NULL,
    "fromMe" BOOLEAN NOT NULL,
    "messageId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_messageLogs" ("createdAt", "id", "messageType", "updatedAt") SELECT "createdAt", "id", "messageType", "updatedAt" FROM "messageLogs";
DROP TABLE "messageLogs";
ALTER TABLE "new_messageLogs" RENAME TO "messageLogs";
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;
