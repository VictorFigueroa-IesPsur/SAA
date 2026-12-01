"use client";

import { useState } from "react";

import { IconBrain, IconCheck, IconVolume } from "@/components/Icons";
import type { ResultadoSimplificacion, TerminoGlosario } from "@/lib/types";

interface CognitiveStepCardsProps {
  textoOriginal: string;
  resultado: ResultadoSimplificacion;
  onEscuchar: (texto: string) => void;
}

function nivel(palabras: number): { color: string; etiqueta: string } {
  if (palabras <= 60) return { color: "#15803d", etiqueta: "Fácil" };
  if (palabras <= 110) return { color: "#f59e0b", etiqueta: "Moderado" };
  return { color: "#c2410c", etiqueta: "Complejo" };
}

export function CognitiveStepCards({ textoOriginal, resultado, onEscuchar }: CognitiveStepCardsProps) {
  const [terminoActivo, setTerminoActivo] = useState<TerminoGlosario | null>(null);
  const original = nivel(resultado.palabrasOriginales);
  const simplificado = nivel(resultado.palabrasSimplificadas);

  const resaltar = (texto: string) => {
    if (resultado.glosario.length === 0) return texto;
    const partes = texto.split(new RegExp(`\\b(${resultado.glosario.map((g) => g.termino.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\b`, "gi"));
    return partes.map((parte, indice) => {
      const encontrado = resultado.glosario.find(
        (termino) => termino.termino.toLocaleLowerCase("es") === parte.toLocaleLowerCase("es"),
      );
      if (!encontrado) return parte;
      return (
        <button
          key={`${parte}-${indice}`}
          type="button"
          aria-label={`Ver definición sencilla de ${parte}`}
          title={encontrado.explicacion}
          onClick={() => setTerminoActivo(encontrado)}
          className="mx-0.5 rounded-md bg-emerald-100 px-1 font-bold text-emerald-900 underline decoration-dotted"
        >
          {parte}
        </button>
      );
    });
  };

  return (
    <div className="lexi-cognitive" data-focus-block="true">
      <section className="lexi-card border-l-8 border-emerald-700 p-6" aria-labelledby="cognitivo-resumen-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-100 text-emerald-800">
              <IconBrain className="h-5 w-5" />
            </span>
            <div>
              <h3 id="cognitivo-resumen-title" className="text-lg font-black">Ideas clave</h3>
              <p className="text-sm opacity-75">Tres frases cortas antes que un párrafo largo.</p>
            </div>
          </div>
          <span className="lexi-chip text-white" style={{ background: simplificado.color }}>
            {simplificado.etiqueta} · {resultado.palabrasSimplificadas} palabras
          </span>
        </div>
        {resultado.ideasClave.length === 0 ? (
          <p className="mt-5 text-sm opacity-70">Escribe texto en el estudio para generar las ideas clave.</p>
        ) : (
          <ol className="mt-6 grid gap-4">
            {resultado.ideasClave.map((idea, indice) => (
              <li key={`${idea}-${indice}`} className="lexi-idea-card">
                <span className="lexi-idea-num" aria-hidden="true">{indice + 1}</span>
                <p className="min-w-0 flex-1 text-base font-bold leading-relaxed">{resaltar(idea)}</p>
                <button
                  type="button"
                  aria-label={`Escuchar la idea clave ${indice + 1}: ${idea}`}
                  onClick={() => onEscuchar(idea)}
                  className="lexi-btn-secondary shrink-0 px-3 text-xs"
                >
                  <IconVolume className="h-4 w-4" /> Escuchar
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>

      {terminoActivo && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-2xl border p-4 text-sm font-bold"
          style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface-alt)" }}
        >
          {terminoActivo.termino}: {terminoActivo.explicacion}
        </p>
      )}

      <section className="lexi-card p-6" aria-labelledby="cognitivo-texto-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="cognitivo-texto-title" className="flex items-center gap-2 text-lg font-black">
            <IconCheck className="h-5 w-5 text-emerald-700" />
            Versión en Lectura Fácil
          </h3>
          <span className="text-xs font-semibold opacity-75">{resultado.palabrasOriginales} palabras antes · {resultado.palabrasSimplificadas} después</span>
        </div>
        <p className="mt-5 text-lg leading-[1.9]">{resaltar(resultado.texto) || "El texto simplificado aparecerá aquí."}</p>
        <details className="mt-6 border-t pt-5" style={{ borderColor: "var(--border-subtle)" }}>
          <summary className="cursor-pointer text-sm font-bold opacity-75">Comparar con el texto original ({original.etiqueta})</summary>
          <p className="mt-4 text-sm leading-relaxed opacity-80">{textoOriginal || "Escribe texto en el estudio para comparar."}</p>
        </details>
      </section>

      <section className="lexi-card p-6" aria-labelledby="cognitivo-pasos-title">
        <h3 id="cognitivo-pasos-title" className="text-lg font-black">Pasos espaciados, uno por idea</h3>
        <ol className="mt-5 grid gap-4">
          {resultado.pasos.map((paso, indice) => (
            <li key={`${paso}-${indice}`} className="flex min-h-20 items-start gap-4 rounded-3xl border p-5" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}>
              <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-700 text-base font-black text-white">
                {indice + 1}
              </span>
              <p className="min-w-0 flex-1 text-base font-semibold leading-relaxed">{resaltar(paso)}</p>
              <button
                type="button"
                aria-label={`Escuchar el paso ${indice + 1}: ${paso}`}
                onClick={() => onEscuchar(paso)}
                className="lexi-btn-secondary shrink-0 px-3 text-xs"
              >
                <IconVolume className="h-4 w-4" /> Escuchar
              </button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
