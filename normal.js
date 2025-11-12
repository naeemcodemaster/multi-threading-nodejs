import path from 'node:path';
import { mkdir,readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url'
import {Jimp} from 'jimp'


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename)


const OUTPUT_DIR = 'normal-output'
const INPUT_DIR = 'input-images'
async function processImage(imagePath,filename){

    const outputSubDirPath = path.join(OUTPUT_DIR,filename.split('.')[0]);
    await mkdir(outputSubDirPath, {recursive:true});
    const image = await Jimp.read(imagePath);
    image.resize({w:100})
    await image.write(path.join(outputSubDirPath,'resize.jpg'))

}


async function main(){

    const files = await readdir(INPUT_DIR)
    const imageFiles = files.filter((file)=>/\.(jpg|jpeg|png|webp)$/i.test(file))
    console.log(imageFiles)


    for(let i = 0; i < imageFiles.length;i++){
        const file = imageFiles[i]
        const filePath = path.join(INPUT_DIR,file);
        await processImage(filePath, file)
    }

    // const filePath = path.join(__dirname, 'input-images','one.PNG');
    // await processImage(filePath,'one.PNG')
}

main();