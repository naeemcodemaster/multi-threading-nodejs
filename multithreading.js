import { Worker } from 'node:worker_threads';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readdir } from 'node:fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename)

const WORKER_FILE_PATH = path.join(__dirname, 'worker.js');

function runWorker(filePath, filename) {
    return new Promise((resolve, reject) => {
        const worker = new Worker(WORKER_FILE_PATH, {
            workerData: {
                filePath,
                filename
            }
        });
        worker.on('message', resolve);
        worker.on('error', reject);
        worker.on('exit', (code) => {
            if (code !== 0) reject(new Error(`Worker stopped with exit code ${code}`))
        })
    })


}

async function main() {
    const INPUT_DIR = 'input-images'
    const files = await readdir(INPUT_DIR)
    const imageFiles = files.filter((file) => /\.(jpg|jpeg|png|webp)$/i.test(file))
    console.log(imageFiles)

    // const startTime = Date.now();
    // for (let i = 0; i < imageFiles.length; i++) {
    //     const file = imageFiles[i]
    //     const filePath = path.join(INPUT_DIR, file);


    //     const data = await runWorker(filePath,file);
    //     console.log("data received ", data);


    //     // await processImage(filePath, file)
    //     // console.log(`${file} processed!`)
    // }

    const startTime = Date.now();


    // This is fine but probaletic => 100 files -> 100 workers  => Solution is Worker pool
    const imagePromises = imageFiles.map(async (file) => {
        const filePath = path.join(INPUT_DIR, file);
        const data = await runWorker(filePath, file);
        return data;
    })
    const totalTime = Date.now() - startTime;
    await Promise.all(imagePromises)
    console.log("=".repeat(30));
    console.log("MULTITHREADING PROCESSING");
    console.log("=".repeat(30));
    console.log(`Total time: ${totalTime}ms (${(totalTime / 1000).toFixed(2)}s)`);
    console.log(`Avearge image time: ${(totalTime / imageFiles.length).toFixed(2)}ms)`);
    console.log("=".repeat(30))


}
main()