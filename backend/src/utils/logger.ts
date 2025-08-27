import { createLogger, format, transports } from 'winston';

// Adiciona cores aos níveis de log

export const logger = createLogger({
  level: process.env.LOG_LEVEL || 'info', // Define o nível de log
  format: format.combine(
    format.timestamp({ format: 'DD/MM HH:mm:ss' }), // Adiciona timestamp no formato local
    format.printf(({ timestamp, level, message }) => {
      return `${timestamp} [${level}]: ${message}`; // Formato do log
    })
  ),
  transports: [
    new transports.Console(), // Log no console
    ...(process.env.LOG_FILE !== 'false' ? [new transports.File({
        filename: 'logs/app.log',
     maxsize:50000000,
     maxFiles:2
    })] : []), // Log em arquivo se LOG_FILE for true
  ],
});

/* export const messageLogger = (filename: string) => {
  return createLogger({
    level: process.env.LOG_LEVEL || 'info', // Define o nível de log
    format: format.combine(
      format.timestamp({ format: 'DD/MM HH:mm:ss' }), // Adiciona timestamp no formato local
      format.printf(({ timestamp, level, message }) => {
        return `${timestamp} [${level}]: ${message}`; // Formato do log
      })
    ),
    transports: [
      new transports.Console(), // Log no console
      ...(true ? [new transports.File({
          filename: `logs/messages/${filename}.log`, // Usa o parâmetro filename
          maxsize: 50000000,
          maxFiles: 1
      })] : []), // Log em arquivo se LOG_FILE for true
    ],
  });
}; */

// Exemplo de uso

