import archiver from 'archiver';
import * as fs from 'fs';
interface File {
    name: string;
    path: string;
  }


async function createZip(files: File[], zipName: string) {
    const output = fs.createWriteStream(`${zipName}.zip`);
    const archive = archiver('zip', { zlib: { level: 9 } });
  
    archive.on('error', (err) => {
      throw err;
    });
  
    archive.pipe(output);
  
    files.forEach((file) => {
      archive.file(file.path, { name: file.name });
    });
  
    await archive.finalize();
    return `${zipName}.zip`
  }

  export default createZip