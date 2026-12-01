"use client";

import { useState } from "react";

import { IconVolume } from "@/components/Icons";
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
    <div className="space-y-5" data-focus-block="true">
      <div className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-3xl border-l-8 p-5" style={{ borderColor: original.color, background: "var(--bg-surface)" }}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-black">Texto original</h3>
            <span className="lexi-chip text-white" style={{ background: original.color }}>{original.etiqueta}</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed">{textoOriginal || "Escribe texto en el estudio para comparar."}</p>
          <p className="mt-3 text-xs opacity-70">{resultado.palabrasOriginales} palabras</p>
        </article>
        <article className="rounded-3xl border-l-8 p-5" style={{ borderColor: simplificado.color, background: "var(--bg-surface)" }}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-black">Adaptación Lectura Fácil</h3>
            <span className="lexi-chip text-white" style={{ background: simplificado.color }}>{simplificado.etiqueta}</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed">{resaltar(resultado.texto)}</p>
          <p className="mt-3 text-xs opacity-70">{resultado.palabrasSimplificadas} palabras</p>
        </article>
      </div>

      {terminoActivo && (
        <p role="status" aria-live="polite" className="rounded-2xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-bold text-emerald-900">
          {terminoActivo.termino}: {terminoActivo.explicacion}
        </p>
      )}

      <ol className="grid gap-3 md:grid-cols-2">
        {resultado.pasos.map((paso, indice) => (
          <li key={`${paso}-${indice}`} className="flex gap-3 rounded-3xl border p-4" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-orange-100 text-lg font-black text-orange-900">
              {indice + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-relaxed">{resaltar(paso)}</p>
              <button
                type="button"
                aria-label={`Escuchar el paso ${indice + 1}: ${paso}`}
                onClick={() => onEscuchar(paso)}
                className="lexi-btn-secondary mt-3 px-3 text-xs"
              >
                <IconVolume className="h-4 w-4" /> Escuchar paso
              </button>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
