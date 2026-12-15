import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import https from "node:https";

const require = createRequire(import.meta.url);
const root = process.cwd();
const outPdf = path.join(root, "public", "vendor", "pdfjs");
const outTess = path.join(root, "public", "vendor", "tesseract");
const outLang = path.join(outTess, "lang");
mkdirSync(outPdf, { recursive: true });
mkdirSync(outLang, { recursive: true });

function copyIf(src, dest) {
  if (!src || !existsSync(src)) return false;
  mkdirSync(path.dirname(dest), { recursive: true });
  cpSync(src, dest);
  console.log(`[assets] ${path.basename(src)} -> ${path.relative(root, dest)}`);
  return true;
}

function download(url, dest) {
  if (existsSync(dest)) return Promise.resolve(true);
  return new Promise((resolve) => {
    const file = writeFileSync; // placeholder
    https.get(url, (res) => {
      if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        download(res.headers.location, dest).then(resolve);
        return;
      }
      if (res.statusCode !== 200) { res.resume(); console.warn('[assets] no se pudo descargar', url, res.statusCode); resolve(false); return; }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => { writeFileSync(dest, Buffer.concat(chunks)); console.log('[assets] descargado', path.basename(dest)); resolve(true); });
    }).on('error', (e) => { console.warn('[assets] error descarga', e.message); resolve(false); });
  });
}

try {
  const pdfWorker = require.resolve("pdfjs-dist/build/pdf.worker.min.mjs");
  copyIf(pdfWorker, path.join(outPdf, "pdf.worker.min.mjs"));
} catch (e) {
  console.warn("[assets] pdfjs worker no copiado:", e.message);
}

try {
  const tessRoot = path.dirname(require.resolve("tesseract.js/package.json"));
  copyIf(path.join(tessRoot, "dist", "worker.min.js"), path.join(outTess, "worker.min.js"));
  const coreRoot = path.dirname(require.resolve("tesseract.js-core/package.json"));
  for (const name of [
    "tesseract-core.wasm.js",
    "tesseract-core-simd.wasm.js",
    "tesseract-core-lstm.wasm.js",
    "tesseract-core-simd-lstm.wasm.js",
  ]) {
    copyIf(path.join(coreRoot, name), path.join(outTess, name));
  }
} catch (e) {
  console.warn("[assets] tesseract assets no copiados:", e.message);
}

await download('https://tessdata.projectnaptha.com/4.0.0_fast/spa.traineddata.gz', path.join(outLang, 'spa.traineddata.gz'));
console.log("[assets] listo");
