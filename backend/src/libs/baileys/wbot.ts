import makeWASocket, {
  DisconnectReason,
  WASocket,
  fetchLatestBaileysVersion,
  Contact as BContact, isJidBroadcast,
  useMultiFileAuthState,
  proto
} from "@whiskeysockets/baileys";
import { Boom } from "@hapi/boom";
import MAIN_LOGGER from "@whiskeysockets/baileys/lib/Utils/logger";
import Whatsapp from "../../models/Whatsapp";

import { logger } from "../../utils/logger";
import AppError from "../../errors/AppError";
import { getIO } from "../socket";
import { Store } from "./store";
import { StartWhatsAppSession } from "../../services/WhatsappService/StartWhatsAppSession";
import createOrUpdateBaileysService from "../../services/BaileysServices/CreateOrUpdateBaileysService";
import fs from 'fs';
import path from 'path';
import Message from "../../models/Message";

interface IWebMessageInfo {
    key: proto.IMessageKey;
    message?: proto.IMessage; // Torna a propriedade 'message' opcional
    // Outros campos que IWebMessageInfo pode ter
}

// Implementação simples de cache em memória para substituir NodeCache
class SimpleCache {
  private cache: Map<string, { value: any; expiry: number }> = new Map();
  private ttl: number;

  constructor(options: { stdTTL: number; maxKeys?: number; checkperiod?: number }) {
    this.ttl = options.stdTTL * 1000; // converter para ms
  }

  set(key: string, value: any): void {
    const expiry = Date.now() + this.ttl;
    this.cache.set(key, { value, expiry });
  }

  get(key: string): any {
    const item = this.cache.get(key);
    if (!item) return undefined;
    
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return undefined;
    }
    
    return item.value;
  }

  del(key: string): void {
    this.cache.delete(key);
  }

  flushAll(): void {
    this.cache.clear();
  }
}

const loggerBaileys = MAIN_LOGGER.child({});
loggerBaileys.level = "silent";

type Session = WASocket & {
  id?: number;
  store?: Store;
};



const sessions: Session[] = [];

const retriesQrCodeMap = new Map<number, number>();

export const getWbotBaileys = (whatsappId: number): Session => {
  const sessionIndex = sessions.findIndex(s => s.id === whatsappId);

  if (sessionIndex === -1) {
    throw new AppError("ERR_WAPP_NOT_INITIALIZED");
  }
  return sessions[sessionIndex];
};

export const removeWbot = async (
  whatsappId: number,
  isLogout = true
): Promise<void> => {
  try {
    const sessionPath = `./sessions/whatsapp_${whatsappId}`;
    const sessionIndex = sessions.findIndex(s => s.id === whatsappId);
    if (sessionIndex !== -1) {
      if (isLogout) {
        sessions[sessionIndex].logout();
        sessions[sessionIndex].ws.close();
        fs.readdir(sessionPath, (err, files) => {
          if (err) {
            logger.error(`Erro ao ler a pasta: ${err}`);
            return;
          }
          for (const file of files) {
            fs.unlink(path.join(sessionPath, file), (unlinkErr) => {
              if (unlinkErr) {
                logger.error(`Erro ao deletar o arquivo: ${unlinkErr}`);
              }
            });
          }
        });
      }

      sessions.splice(sessionIndex, 1);
    }
  } catch (err) {
    logger.error(err);
  }
};

export const initWbotBaileys = async (whatsapp: Whatsapp): Promise<Session> => {
  return new Promise((resolve, reject) => {
    try {
      (async () => {
        const io = getIO();
        const sessionPath = `./sessions/whatsapp_${whatsapp.id}`;

        const whatsappUpdate = await Whatsapp.findOne({
          where: { id: whatsapp.id }
        });

        if (!whatsappUpdate) return;

        const { id, name, isMultidevice } = whatsappUpdate;
        const { isLatest, version } = await fetchLatestBaileysVersion();

        logger.debug(`using WA v${version.join(".")}, isLatest: ${isLatest}`);
        logger.debug(`isMultidevice: ${isMultidevice}`);
        logger.debug(`Starting session ${name}`);
        let retriesQrCode = 0;

        let wsocket: Session = null;

        const { state, saveCreds } = await useMultiFileAuthState(sessionPath);
        const msgRetryCounterCache = new SimpleCache({
          stdTTL: 600,
          maxKeys: 1000,
          checkperiod: 300
        });

        wsocket = makeWASocket({
          logger: loggerBaileys,
          printQRInTerminal: false,
          auth: {
            creds: state.creds,
            /** caching makes the store faster to send/recv messages */
            keys: state.keys,
          },
          version,
          browser: ["Echat", "Chrome", "116.0"], // Corrigido para incluir espaços
          markOnlineOnConnect: false, // Adicione um espaço antes de false
          msgRetryCounterCache,
          shouldIgnoreJid: (jid) => {  // ignorar mensagens de grupo e broadcast
            return isJidBroadcast(jid)
          },
          getMessage: async (key) => {
            let result = await Message.findOne({where:{id:key.id}})
            if(result)
            {
              const mensagem = JSON.parse(result.dataJson) as IWebMessageInfo;
              return mensagem.message;
            }
            else
            {
              // Aguarda 10 segundos e tenta buscar novamente
              await new Promise(resolveTimeout => setTimeout(resolveTimeout, 10000));
              result = await Message.findOne({where:{id:key.id}})
              if(result)
              {
                const mensagem = JSON.parse(result.dataJson) as IWebMessageInfo;
                return mensagem.message;
              }
              else
              {
                return undefined
              }
            }
          }
        
        })

        wsocket.ev.on(
          "connection.update",
          async ({ connection, lastDisconnect, qr }) => {
            logger.debug(
              `Socket  ${name} Connection Update ${connection || ""} ${lastDisconnect || ""
              }`
            );
            const disconect = (lastDisconnect?.error as Boom)?.output
              ?.statusCode;

            if (connection === "close") {
              if (disconect === 403 || disconect === 401) {

                fs.readdir(sessionPath, (err, files) => {
                  if (err) {
                    logger.error(`Erro ao ler a pasta: ${err}`);
                    return;
                  }
                  for (const file of files) {
                    fs.unlink(path.join(sessionPath, file), (unlinkErr) => {
                      if (unlinkErr) {
                        logger.error(`Erro ao deletar o arquivo: ${unlinkErr}`);
                      }
                    });
                  }
                });

                io.emit("whatsappSession", {
                  action: "update",
                  session: whatsapp
                });
                removeWbot(id, false);
              }

              if (disconect !== DisconnectReason.loggedOut) {
                //console.log("loggedOut >>> 1")
                removeWbot(id, false);
                setTimeout(() => StartWhatsAppSession(whatsapp), 2000);
              }

              if (disconect === DisconnectReason.loggedOut) {
                //console.log("loggedOut >>> 2")
                await whatsapp.update({
                  status: "PENDING",
                  //session: "",
                  number: ""
                });
                fs.readdir(sessionPath, (err, files) => {
                  if (err) {
                    logger.error(`Erro ao ler a pasta: ${err}`);
                    return;
                  }
                  for (const file of files) {
                    fs.unlink(path.join(sessionPath, file), unlinkErr => {
                      if (unlinkErr) {
                        logger.error(`Erro ao deletar o arquivo: ${unlinkErr}`);
                      }
                    });
                  }
                });



                io.emit("whatsappSession", {
                  action: "update",
                  session: whatsapp
                });
                removeWbot(id, false);
                setTimeout(() => StartWhatsAppSession(whatsapp), 2000);
              }
            }

            if (connection === "open") {
              await whatsapp.update({
                status: "CONNECTED",
                qrcode: "",
                retries: 0
              });

              wsocket.ev.on("contacts.upsert", async (contacts: BContact[]) => {
                await createOrUpdateBaileysService({
                  whatsappId: whatsapp.id,
                  contacts
                });
              });

              io.emit("whatsappSession", {
                action: "update",
                session: whatsapp
              });

              const sessionIndex = sessions.findIndex(
                s => s.id === whatsapp.id
              );
              if (sessionIndex === -1) {
                wsocket.id = whatsapp.id;
                sessions.push(wsocket);
              }

              resolve(wsocket);
            }

            if (qr !== undefined) {
              if (retriesQrCodeMap.get(id) && retriesQrCodeMap.get(id) >= 3) {
                await whatsappUpdate.update({
                  status: "DISCONNECTED",
                  qrcode: ""
                });
                fs.readdir(sessionPath, (err, files) => {
                  if (err) {
                    logger.error(`Erro ao ler a pasta: ${err}`);
                    return;
                  }
                  for (const file of files) {
                    fs.unlink(path.join(sessionPath, file), (unlinkErr) => {
                      if (unlinkErr) {
                        logger.error(`Erro ao deletar o arquivo: ${unlinkErr}`);
                      }
                    });
                  }
                });
                io.emit("whatsappSession", {
                  action: "update",
                  session: whatsappUpdate
                });
                wsocket.ev.removeAllListeners("connection.update");
                wsocket.ws.close();
                wsocket = null;
                // retriesQrCode = 0;
                retriesQrCodeMap.delete(id);
              } else {
                logger.debug(`Session QRCode Generate ${name}`);
                retriesQrCodeMap.set(id, (retriesQrCode += 1));

                await whatsapp.update({
                  qrcode: qr,
                  status: "qrcode",
                  retries: 0
                });
                const sessionIndex = sessions.findIndex(
                  s => s.id === whatsapp.id
                );

                if (sessionIndex === -1) {
                  wsocket.id = whatsapp.id;
                  sessions.push(wsocket);
                }

                io.emit("whatsappSession", {
                  action: "update",
                  session: whatsapp
                });
              }
            }
          }
        );

        wsocket.ev.on("creds.update", saveCreds);
      })();
    } catch (error) {
      logger.error(error);
      console.log(error);
      reject(error);
      //process.exit(0)
    }
  });
};
