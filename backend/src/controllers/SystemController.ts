import { Request, Response } from "express";
import { readdir } from 'fs/promises';
import path from "path";
import fs from "fs"


export const restartPm2 = async (req: Request, res: Response)  => {
      setTimeout(() => {
            process.exit(0)
      }, 2000);

};


export const findLogs = async (req: Request, res: Response) => {
  const logsDir = path.join(__dirname, '../../logs'); // Caminho do diretório de logs

  try {
    const files = await readdir(logsDir); // Lê os arquivos do diretório
    const logFiles = files.filter(file => file.endsWith('.log')); // Filtra apenas arquivos .log
    const latestLogFile = logFiles.sort((a, b) => {
      const aStat = fs.statSync(path.join(logsDir, a));
      const bStat = fs.statSync(path.join(logsDir, b));
      return bStat.mtime.getTime() - aStat.mtime.getTime(); // Compara as datas de modificação
    })[0]; // Pega o arquivo mais recente

    const logFilePath = path.join(logsDir, latestLogFile); // Caminho do arquivo de log mais recente

    fs.readFile(logFilePath, 'utf8', (err, data) => {
      if (err) {
        return res.status(500).send('Erro ao ler o arquivo de log');
      }

      const lines = data.split('\n'); // Divide o conteúdo em linhas
      const last1000Lines = lines.slice(-1000).join('\n'); // Pega as últimas 1000 linhas

      res.type('text/plain'); // Define o tipo de conteúdo como texto
      res.send(last1000Lines);  // Pega as últimas 1000 linhas

// Envia as últimas 1000 linhas como resposta

    })
    // ... restante do código ...
  } catch (err) {
    return res.status(500).send('Erro ao ler o diretório de logs');
  }
};


