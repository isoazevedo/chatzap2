import moment from "moment";
import Contact from "../../models/Contact";
import Message from "../../models/Message";
import Ticket from "../../models/Ticket";
import * as fs from 'fs';
import puppeteer from 'puppeteer';
import path from "path";
import { Op } from "sequelize";
import { logger } from "../../utils/logger";
import { MediaPreview } from "../ReportService/MediaPreview";
import createZip from "../../helpers/CreateZipFolder";
import AppError from "../../errors/AppError";

async function writeFile(filename, data, errorHandler) {
  return new Promise((resolve, reject) => {
    fs.writeFile(filename, data, (e) => {
      if (e) {
        errorHandler(e);
        // if you want to continue and adjust the count 
        // even if the writeFile failed
        // you don't need the reject here
        return reject(e);
      }
      resolve(data);
    });
  });
}



interface TicketData {
  ticket: Ticket;
  messagesToTicket: Message[];
}


async function convertHTMLToPDF(html, outputPath, pathName) {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  }
  );
  const page = await browser.newPage(); 
  //await new Promise(r => setTimeout(r, 500));
  await page.goto( `${process.env.BACKEND_URL}/public/temp/${pathName}/conversas.html`);
  await page.waitForTimeout(2000);
  await page.pdf({ path: outputPath, format: 'a4', printBackground: true });
  await browser.close();

}


interface Request {
    initialDate: string;
  finalDate: string;
  contact: Contact;
}

async function run({ messagesToTicketsMenores, contact, tempFolder, initialDate, finalDate, pathName }): Promise<void> {
  //console.log(messagesToTicket)
  const ticket = messagesToTicketsMenores[0].ticket
  let messagesToHtml = ''
  for (let index = 0; index < messagesToTicketsMenores.length; index++) {
    if (index > 0) {
      messagesToHtml += `
      <div class="page-break"}>
      <page size="A4">
      <div class="title">
          <div class="title">
          <p>Pagina: ${index + 1} de ${messagesToTicketsMenores.length} </p>
          </div>
      </div>
      </page>
      </div>
      `
    }


    messagesToTicketsMenores[index].forEach((m, i) => {

      //console.log(">>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>", JSON.stringify(m, null,2))
      messagesToHtml += `
      <div>
        <div class=${m.fromMe ? "message-fromMe" : "message-fromContact"} >

          <div class="row">
            <div class=${m.mediaUrl ? "col-sm-5" : "col-sm-12"}>
            <div>
            ${m.fromMe ? `<span class="user">Atendente: ${m?.ticket?.user?.name || ""}</span><span class="userDay"> ${moment(m.createdAt).format("DD/MM/YY HH:mm")}</span>` :
          `<span class="contact">Contato: ${contact.name}: </span><span class="contactDay"> ${moment(m.createdAt).format("DD/MM/YY HH:mm")}</span>`} 
            
            </div>
              
                <pre style="
                overflow-x: auto;
                white-space: pre-wrap;
                word-wrap: break-word;
                 font-size:18px; ">${m.body.replace('*', '').replace('*', '')}</pre>
              
            </div>
          ${m.mediaUrl ? `<div class="col-sm-5"> <div class="center">${MediaPreview({ url: m.mediaUrl, width: null, height: 200 })}</div></div> ` : ""}
          </div>
        </div>
      </div>
      `
    })
    messagesToHtml += `
    </page>
    </div}>`

  }





  const html = `
  <html>
<head>
  <title>Conversa em Chat</title>
  <style>
    .chat-container {
      padding: 10px;
      margin-top: 35px;
      margin-bottom: 35px;
    }
    pre {
      display: unset;
      font-family: monospace;
      border: none;

    }
    .title {
        text-align: center;
        margin-top: 25px

    }
    .center {
      text-align: center;
    }
    .page-break {
      page-break-before: always;
    }
    .user {
      font-weight: bold;
      font-size: 14px;
      color: #05055a;
      margin-right: 20px;
    }
    .head {
      margin-bottom: -6;
    }

    .contact {
      font-weight: bold;
      font-size: 14px;
      color: #022e02;
      margin-right: 20px;
    }

    .userDay {
      font-weight: bold;
      font-size: 12px;
      color: #060696;

    }
    .contactDay {
      font-weight: bold;
      font-size: 12px;
      color: #045704;

    }

    .message-fromMe {
      margin-bottom: 10px;
      margin-top: 10px;
      padding-left: 5px;
      border-radius: 5px;
      padding-bottom: -1px;
      box-shadow: 1px 3px #ccffcc;
      background-color: #e6ffe6;
    }
    .message-fromContact {
      margin-left: 30px;
      margin-bottom: 10px;
      margin-top: 10px;
      padding-left: 5px;
      padding-bottom: -1px;
      border-radius: 5px;
      box-shadow: 1px 3px #d1e0e0;
      background-color: #f0f5f5;

    }
    .details {
        min-width: '100%';
        max-width: '100%';
    }
    page {
      background: white;
      display: block;
      margin: 0 auto;
      padding:25px;
      margin-bottom: 0.5cm;
      box-shadow: 0 0 0.5cm rgba(0,0,0,0.5);
    }
    page[size="A4"] {  

    }


  </style>
  <link rel="stylesheet" href="https://stackpath.bootstrapcdn.com/bootstrap/4.5.0/css/bootstrap.min.css">
</head>
<body>
<page size="A4">
<div class="row head">
      
        <div class="col-sm-4">
          <h5 class="card-title">Informações do contato</h5>
          <span class="">Nome: ${contact.name}</span></br>
          <span class="">Numero do WhatsApp: ${contact.number}</span>
        </div>
        <div class="col-sm-4">
              <h5 class="card-title">Informações</h5>
              <span class="">Data de inicio da exportação: ${moment(initialDate).format("DD/MM/YY HH:mm")}</span></br>
              <span class="">Data do  termino da exportação: ${moment(finalDate).format("DD/MM/YY HH:mm")}</span></br>
        </div>
    </div>
    <hr/>

  <div class="center">
    <h3>
        Mensagens da conversa
    </h3>
  </div>

  <div class="chat-container">
  ${messagesToHtml}
  </div>
  </page>
</body>
</html>
  `;

  //console.log(html)

  const caminhoArquivo = path.resolve(tempFolder, `conversas.html`);

  // Escreve o texto no arquivo

   await writeFile(caminhoArquivo,html, (err) => {})

  const outputPath = path.resolve(tempFolder, `conversas.pdf`)
  await convertHTMLToPDF(html, outputPath, pathName);
}

const generatePDF = async ({ contact, messages, initialDate, finalDate, tempFolder, pathName }) => {

  const countMediaMessages = messages.filter(m => m.mediaPath).length
  let tamanhoSubmessagesToTicket = 8;

  if (countMediaMessages > 6) {
    tamanhoSubmessagesToTicket = 6
  }

  const messagesToTicketsMenores = [];

  for (let i = 0; i < messages.length; i += tamanhoSubmessagesToTicket) {
    const submessagesToTicket = messages.slice(i, i + tamanhoSubmessagesToTicket);
    messagesToTicketsMenores.push(submessagesToTicket);
  }




  await run({ messagesToTicketsMenores, contact, tempFolder, initialDate, finalDate, pathName }).catch((error) => logger.error(error))
    .then(async () => {
      let filesTo = []
      messages.forEach(m => {
        if (m.mediaPath) {
          console.log("m.mediaPath>>>", m.mediaPath)
          const fileNameLength = m.mediaUrl.split("/").length
          const name = m.mediaUrl.split("/")[fileNameLength - 1]
          filesTo.push({ name, path: m.mediaPath })
        }
      })
      const pdf = path.resolve(tempFolder, `conversas.pdf`)
      filesTo.push({ name: `conversas.pdf`, path: pdf })

      const html = path.resolve(tempFolder, `conversas.html`)
      filesTo.push({ name: `conversas.html`, path: html })
      const zipName = path.resolve(tempFolder, `${contact.name}`)
      let i = 0
      while (!fs.existsSync(pdf) && i < 15) {
        await new Promise(r => setTimeout(r, 1000));
        i++
        //console.log("Aguardando geração do PDF", new Date().getTime())
      }
      await new Promise(r => setTimeout(r, 1000));
      const file = await createZip(filesTo, zipName).then(() => {
      }
      )
    }
    )

    
  return `${process.env.BACKEND_URL}/public/temp/${pathName}/${contact.name}.zip`

}



export const ExportTicketService = async ({ initialDate, finalDate, contact }: Request) => {

  //console.log("contactId>>>>>>>>>",contact)
  const startedDate = new Date(initialDate).getTime();
  const endDate = new Date(finalDate).getTime();

  const messages = await Message.findAll({
    where: {
      createdAt: { [Op.between]: [startedDate, endDate] },
    },
    include: [
      "contact",
      {
        model: Message,
        as: "quotedMsg",
        include: ["contact"]
      },
      {
        model: Ticket,
        where: { contactId: contact.id, status: { [Op.notLike]: "api%" } },
        required: true,
        attributes: ["contactId", "id", "status"],
        include: ["contact", "user"]
      }
    ],
    order: [["createdAt", "DESC"]]
  });

  if(!messages.length){
    throw new AppError("Não Existe Conteúdo para ser exportado entre estas datas, por favor tente outras datas")
  }

  //console.log("Quantidade de mensagens : ", JSON.stringify(messages, null, 2))
  const pathName = new Date().getTime()

  const caminhoTempPath = path.resolve(`public`, `temp`, `${pathName}`);
  const tempFolder = caminhoTempPath
  fs.access(tempFolder, fs.constants.F_OK, (err) => {
    if (err) {
      logger.info(`Criando a pasta ${tempFolder}`);
      fs.mkdirSync(tempFolder, { recursive: true })
      return;
    }
  }
  )


  await new Promise(r => setTimeout(r, 200));
  const url = await generatePDF({ contact, messages: messages.reverse(), initialDate, finalDate, tempFolder, pathName });

  console.log(url)
  return url

  /*
  const tempFolder = path.resolve(CompanyPath(ticket.companyId), 'temp')
  const zipName = path.resolve(tempFolder, `Ticket-${ticket.protocol}.zip`)
  let i = 0
  while (!fs.existsSync(zipName) && i < 15) {
    await new Promise(r => setTimeout(r, 1000));
    i++
  //console.log("Aguardando geração do zip",new Date().getTime())
  }
  await new Promise(r => setTimeout(r, 1000));
  return url */
} 