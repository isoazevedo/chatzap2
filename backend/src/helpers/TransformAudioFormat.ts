
import ffmpegPath from "@ffmpeg-installer/ffmpeg";
import { exec } from "child_process";
import fs from "fs";
import path from "path";



export const oggToMp3 = async (audio: string, unlink =true): Promise<string> => {
    const outputAudio = `${audio.slice(0, -4)}-audio.mp4`;
    const fileName = path.basename(outputAudio)

    return new Promise((resolve, reject) => {
      exec(
        `${ffmpegPath.path} -i ${audio}  ${outputAudio} -y`,
        (error, _stdout, _stderr) => {
          if (error) reject(error);
          unlink && fs.unlinkSync(audio);
          resolve(fileName);
        }
      );
    });
  };
  
  export const mp3ToOgg = async (audio: string,  unlink =true, suffix=""): Promise<string> => {
  //console.log(audio)
    const format = audio.substring(audio.length - 3)
    const outputAudio = `${audio.slice(0, -4)}${suffix}.ogg`;
    if(format === 'mp3'){
      return new Promise((resolve, reject) => {
        exec(
          `${ffmpegPath.path} -i ${audio} -c:a libopus ${outputAudio} -y`,
          (error, _stdout, _stderr) => {
            if (error) reject(error);
            unlink && fs.unlinkSync(audio);
            resolve(outputAudio);
          }
        );
      });
    }else{
      return audio
     }
  };
  