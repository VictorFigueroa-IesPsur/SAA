"use client";

import { useRef, useState } from "react";

import { IconBook, IconPlus } from "@/components/Icons";
import { extractPdfText, type PdfExtractResult } from "@/lib/pdf/extract-pdf";

interface Props {
  onExtraido: (resultado: PdfExtractResult) => void;
}

export function PdfImportCard({ onExtraido }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [progreso, setProgreso] = useState("");
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [ultimoArchivo, setUltimoArchivo] = useState<File | null>(null);
  const [ofrecerOcr, setOfrecerOcr] = useState(false);

  const procesar = async (file: File, allowOcr: boolean) => {
    setOcupado(true);
    setError("");
    setAviso("");
    setProgreso("Preparando PDF...");
    try {
      const resultado = await extractPdfText(file, {
        allowOcr,
        maxBytes: 25 * 1024 * 1024,
        maxPages: 60,
        maxOcrPages: 25,
        onProgress: (p) => setProgreso(p.message),
      });
      setOfrecerOcr(resultado.avisos.some((a) => a.includes("escaneadas")));
      setAviso(resultado.avisos.join(" "));
      onExtraido(resultado);
      setProgreso(`Listo: ${resultado.paginas} página(s), ${resultado.caracteres} caracteres${resultado.paginasOcr ? `, ${resultado.paginasOcr} con OCR` : ""}.`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "No se pudo procesar el PDF";
      setError(msg);
      setProgreso("");
      if (msg.includes("OCR") || msg.includes("texto útil")) setOfrecerOcr(true);
    } finally {
      setOcupado(false);
    }
  };

  const alSeleccionar = async (file: File | null) => {
    if (!file) return;
    setUltimoArchivo(file);
    setOfrecerOcr(false);
    await procesar(file, false);
  };

  return (
    <div className="rounded-3xl border p-4" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface-alt)" }}>
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-teal-100 text-teal-800"><IconBook className="h-5 w-5" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-black">Importar PDF con OCR (sin subir archivo)</p>
          <p className="mt-1 text-xs opacity-75">Extrae texto en tu navegador. Si el PDF es escaneado o no tiene texto, aparecerá la opción de <strong>Reconocer texto (OCR)</strong>.</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          aria-label="Seleccionar archivo PDF"
          onChange={(e) => void alSeleccionar(e.target.files?.[0] ?? null)}
        />
        <button type="button" className="lexi-btn-primary px-4 text-sm" disabled={ocupado} onClick={() => inputRef.current?.click()}>
          <IconPlus className="h-4 w-4" /> {ocupado ? "Procesando..." : "Seleccionar PDF"}
        </button>
        <button
          type="button"
          className="lexi-btn-secondary px-4 text-sm"
          disabled={ocupado}
          onClick={async () => {
            try {
              setOcupado(true);
              setError("");
              setProgreso("Cargando PDF de muestra...");
              const res = await fetch("/samples/muestra-accesibilidad.pdf");
              const blob = await res.blob();
              const file = new File([blob], "muestra-accesibilidad.pdf", { type: "application/pdf" });
              setUltimoArchivo(file);
              await procesar(file, false);
            } catch {
              setError("No se pudo cargar la muestra de PDF.");
              setOcupado(false);
            }
          }}
        >
          Cargar PDF de muestra
        </button>
        {ultimoArchivo && (
          <button type="button" className="lexi-btn-secondary px-4 text-sm" disabled={ocupado} onClick={() => ultimoArchivo && void procesar(ultimoArchivo, true)}>
            Aplicar OCR
          </button>
        )}
      </div>

      <div className="mt-3 min-h-5 text-xs" aria-live="polite">
        {progreso && <p className="font-semibold text-teal-800">{progreso}</p>}
        {aviso && <p className="mt-1 text-amber-800">{aviso}</p>}
        {error && <p className="mt-1 font-semibold text-red-700" role="alert">{error}</p>}
      </div>
      <p className="mt-2 text-[11px] opacity-65">Límites: 25 MB, 60 páginas, OCR hasta 25 páginas. El PDF no se envía al servidor.</p>
    </div>
  );
}
