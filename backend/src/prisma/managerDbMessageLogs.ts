import { exec } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { logger } from '../utils/logger';

const createDbMessageLogs = () => {
  const comandoNpx = 'npx prisma migrate dev';
  // Execute o comando npx
  exec(comandoNpx, (error, stdout, stderr) => {
    if (error) {
      logger.error(`Erro ao executar o comando npx: ${error}`);
      return;
    }
    logger.debug(`Saída do comando npx:\n${stdout}`);
  });
}

export const getDbMessageLogExists =  async () => {
  const folder: string = path.resolve(__dirname, "..", "..", "messageLogs");
  const db: string = path.join(folder, 'messageLogs.bd');
  fs.access(db, fs.constants.F_OK, (err) => {
    if (err) {
      logger.error(`O arquivo ${db} não existe.`);
      createDbMessageLogs()
      setTimeout(() => {
        process.exit(0)
      }, 2500);

      return;
    }
    logger.debug(`O arquivo ${db} existe.`);
  });
}

export const deleteDbMessageLogExists = () => {
  const folder: string = path.resolve(__dirname, "..", "..", "messageLogs");
  const db: string = path.join(folder, 'messageLogs.bd');
  fs.access(db, fs.constants.F_OK, (err) => {
    if (err) {
      logger.error(`O arquivo ${db} não existe.`);
      return;
    }
    fs.unlink(db, (err) => {
      if (err) {
        logger.error(`Erro ao deletar o arquivo: ${err}`);
      } else {
        logger.debug(`O arquivo ${db} foi deletado com sucesso.`);
        createDbMessageLogs()
      }
    })


    logger.debug(`O arquivo ${db} existe.`);
  });
}
