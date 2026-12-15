export interface PdfExtractProgress {
  phase: "loading" | "text" | "ocr" | "done";
  page?: number;
  totalPages?: number;
  message: string;
}

export interface PdfExtractResult {
  nombre: string;
  paginas: number;
  paginasOcr: number;
  caracteres: number;
  texto: string;
  avisos: string[];
}

export interface PdfExtractOptions {
  maxBytes?: number;
  maxPages?: number;
  maxOcrPages?: number;
  allowOcr?: boolean;
  signal?: AbortSignal;
  onProgress?: (p: PdfExtractProgress) => void;
}

const DEFAULTS = { maxBytes: 25 * 1024 * 1024, maxPages: 60, maxOcrPages: 25 };

function cleanText(text: string): string {
  return text
    .replace(/\u00A0/g, " ")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, " ")
    .replace(/-\n(?=[a-záéíóúñü])/gi, "")
    .replace(/\r/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

type PdfJsModule = typeof import("pdfjs-dist");

export async function extractPdfText(file: File, options: PdfExtractOptions = {}): Promise<PdfExtractResult> {
  const maxBytes = options.maxBytes ?? DEFAULTS.maxBytes;
  const maxPages = options.maxPages ?? DEFAULTS.maxPages;
  const maxOcrPages = options.maxOcrPages ?? DEFAULTS.maxOcrPages;
  if (!file) throw new Error("Selecciona un archivo PDF");
  if (file.size <= 0 || file.size > maxBytes) throw new Error(`El PDF supera el límite de ${Math.round(maxBytes / 1024 / 1024)} MB`);
  const name = file.name.toLowerCase();
  if (!name.endsWith(".pdf") && file.type !== "application/pdf") throw new Error("El archivo debe ser un PDF");

  options.onProgress?.({ phase: "loading", message: "Cargando PDF..." });
  const pdfjs = (await import("pdfjs-dist")) as PdfJsModule;
  type PdfDoc = { numPages: number; getPage: (n: number) => Promise<{ getTextContent: () => Promise<{ items: Array<{ str?: string }> }>; getViewport: (o: { scale: number }) => { width: number; height: number }; render: (o: unknown) => { promise: Promise<void> }; cleanup?: () => void }>; destroy?: () => Promise<void> };
  const pdfjsAny = pdfjs as unknown as { GlobalWorkerOptions: { workerSrc: string }; getDocument: (src: unknown) => { promise: Promise<PdfDoc> } };
  pdfjsAny.GlobalWorkerOptions.workerSrc = "/vendor/pdfjs/pdf.worker.min.mjs";

  const data = new Uint8Array(await file.arrayBuffer());
  const loading = pdfjsAny.getDocument({ data, useWorkerFetch: false, isEvalSupported: false });
  const doc = await loading.promise;
  const total = Math.min(doc.numPages as number, maxPages);
  const pages: string[] = [];
  const needsOcr: number[] = [];

  for (let i = 1; i <= total; i++) {
    options.signal?.throwIfAborted();
    options.onProgress?.({ phase: "text", page: i, totalPages: total, message: `Extrayendo texto: página ${i} de ${total}` });
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const text = cleanText(content.items.map((it) => String(it.str ?? "")).join(" "));
    pages.push(text);
    if (text.replace(/\s+/g, " ").trim().length < 30) needsOcr.push(i - 1);
    page.cleanup?.();
  }

  const avisos: string[] = [];
  if ((doc.numPages as number) > maxPages) avisos.push(`Solo se procesaron las primeras ${maxPages} páginas.`);

  let paginasOcr = 0;
  if (options.allowOcr && needsOcr.length > 0) {
    const ocrTargets = needsOcr.slice(0, maxOcrPages);
    if (needsOcr.length > maxOcrPages) avisos.push(`Se aplicó OCR a ${maxOcrPages} páginas sin texto; el resto requiere revisión manual.`);
    const { createWorker } = await import("tesseract.js");
    const worker = await createWorker("spa", 1, {
      workerPath: "/vendor/tesseract/worker.min.js",
      corePath: "/vendor/tesseract/",
      langPath: "/vendor/tesseract/lang",
      gzip: true,
      workerBlobURL: false,
      logger: (m: { status?: string; progress?: number }) => {
        if (m?.status === "recognizing text" && typeof m.progress === "number") {
          options.onProgress?.({ phase: "ocr", message: `OCR: ${Math.round(m.progress * 100)}%` });
        }
      },
    } as never);
    try {
      for (const idx of ocrTargets) {
        options.signal?.throwIfAborted();
        options.onProgress?.({ phase: "ocr", page: idx + 1, totalPages: total, message: `OCR: página ${idx + 1} de ${total}` });
        const page = await doc.getPage(idx + 1);
        const viewport = page.getViewport({ scale: 1.6 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("No se pudo crear el lienzo para OCR");
        await page.render({ canvasContext: ctx as unknown as CanvasRenderingContext2D, viewport }).promise;
        const result = await worker.recognize(canvas);
        pages[idx] = cleanText(result.data.text || "");
        paginasOcr++;
        canvas.width = 0;
        canvas.height = 0;
        page.cleanup?.();
      }
    } finally {
      await worker.terminate();
    }
  } else if (needsOcr.length > 0) {
    avisos.push(`${needsOcr.length} página(s) parecen escaneadas o sin texto seleccionable. Puedes activar OCR.`);
  }

  await doc.destroy?.();
  const texto = cleanText(pages.map((p, i) => (p ? `## Página ${i + 1}\n${p}` : `## Página ${i + 1}\n[Sin texto detectable]`)).join("\n\n"));
  if (texto.replace(/[#\s\[\]Sintexto detectable]/g, "").length < 20) {
    throw new Error("No se pudo extraer texto útil del PDF. Si está escaneado, activa OCR o pega el texto manualmente.");
  }
  options.onProgress?.({ phase: "done", message: "Extracción completada" });
  return {
    nombre: file.name.replace(/\.pdf$/i, "").trim() || "Material importado",
    paginas: total,
    paginasOcr,
    caracteres: texto.length,
    texto,
    avisos,
  };
}
