import { Worker } from 'node:worker_threads';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readdir } from 'node:fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const WORKER_FILE_PATH = path.join(__dirname, 'worker.js');

// Helper function to run a single worker
function runWorker(filePath, filename) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(WORKER_FILE_PATH, {
      workerData: { filePath, filename },
    });

    worker.on('message', resolve);
    worker.on('error', reject);
    worker.on('exit', (code) => {
      if (code !== 0)
        reject(new Error(`Worker stopped with exit code ${code}`));
    });
  });
}

// ------------------------------
// NEW: Worker pool implementation
// ------------------------------
async function runWithPool(files, poolSize = 4) {
  const results = [];
  let currentIndex = 0;

  // A function to process the next image
  async function next() {
    if (currentIndex >= files.length) return;
    const file = files[currentIndex++];
    const filePath = path.join('input-images', file);
    const result = await runWorker(filePath, file);
    results.push(result);
    await next(); // process next one recursively
  }

  // Start `poolSize` workers in parallel
  const pool = Array.from({ length: poolSize }, () => next());
  await Promise.all(pool);

  return results;
}

// ------------------------------
// MAIN
// ------------------------------
async function main() {
  const INPUT_DIR = 'input-images';
  const files = await readdir(INPUT_DIR);
  const imageFiles = files.filter((file) =>
    /\.(jpg|jpeg|png|webp)$/i.test(file)
  );

  // // OLD VERSION: Sequential
  // const startTime = Date.now();
  // for (let i = 0; i < imageFiles.length; i++) {
  //   const file = imageFiles[i];
  //   const filePath = path.join(INPUT_DIR, file);
  //   const data = await runWorker(filePath, file);
  //   console.log("data received ", data);
  // }
  // const totalTime = Date.now() - startTime;
  // console.log("=".repeat(30));
  // console.log("NORMAL PROCESSING");
  // console.log("=".repeat(30));
  // console.log(`Total time: ${totalTime}ms (${(totalTime / 1000).toFixed(2)}s)`);
  // console.log("=".repeat(30));

  // // OLD VERSION: All Promises at once (bad for large batches)
  // const startTime = Date.now();
  // const imagePromises = imageFiles.map((file) => {
  //   const filePath = path.join(INPUT_DIR, file);
  //   return runWorker(filePath, file);
  // });
  // await Promise.all(imagePromises);
  // const totalTime = Date.now() - startTime;
  // console.log("=".repeat(30));
  // console.log("MULTITHREADING PROCESSING");
  // console.log("=".repeat(30));
  // console.log(`Total time: ${totalTime}ms (${(totalTime / 1000).toFixed(2)}s)`);
  // console.log(`Average image time: ${(totalTime / imageFiles.length).toFixed(2)}ms`);
  // console.log("=".repeat(30));

  // ✅ NEW VERSION: Worker pool
  const startTime = Date.now();
  const results = await runWithPool(imageFiles, 4); // limit 4 threads
  const totalTime = Date.now() - startTime;

  console.log("=".repeat(30));
  console.log("WORKER POOL PROCESSING");
  console.log("=".repeat(30));
  console.log(`Total time: ${totalTime}ms (${(totalTime / 1000).toFixed(2)}s)`);
  console.log(`Average image time: ${(totalTime / imageFiles.length).toFixed(2)}ms`);
  console.log("=".repeat(30));
}

main();
