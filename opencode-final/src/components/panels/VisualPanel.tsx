"use client";

import { useState } from "react";

import { IconEye, IconPause, IconPlay, IconStop, IconVolume } from "@/components/Icons";
import { useSpeechSynthesis } from "@/components/hooks/useSpeechSynthesis";

interface VisualPanelProps {
  texto: string;
  descripcion: string;
  onDescripcionChange: (valor: string) => void;
  onRegistrar: () => void;
}

const VELOCIDADES = [0.8, 1, 1.2];

export function VisualPanel({ texto, descripcion, onDescripcionChange, onRegistrar }: VisualPanelProps) {
  const [velocidad, setVelocidad] = useState(1);
  const [aviso, setAviso] = useState("");
  const voz = useSpeechSynthesis();

  const reproducir = () => {
    if (!voz.soportado) {
      setAviso("La síntesis de voz no está disponible en este navegador.");
      return;
    }
    const contenido = [texto, descripcion ? `Descripción del recurso: ${descripcion}` : ""]
      .filter(Boolean)
      .join("\n\n");
    voz.hablar(contenido, velocidad);
    setAviso("Reproduciendo el material en voz alta.");
    onRegistrar();
  };

  return (
    <div className="space-y-5" data-focus-block="true">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-amber-700">
            <IconEye className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Accesibilidad visual</h3>
            <p className="text-xs text-slate-500">Voz nativa en español y descripción accesible de recursos</p>
          </div>
        </div>
        <span className="lexi-chip bg-amber-50 text-amber-800">Lector de pantalla · TTS</span>
      </header>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="lexi-panel rounded-2xl border border-amber-200/70 bg-amber-50/50 p-5" aria-labelledby="visual-lector-title">
          <h4 id="visual-lector-title" className="mb-3 text-sm font-bold text-amber-900">
            Reproductor de voz
          </h4>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-label="Reproducir el material con voz"
              onClick={reproducir}
              className="lexi-btn-primary px-3 py-2"
            >
              <IconPlay className="h-4 w-4" />
              Reproducir
            </button>
            <button
              type="button"
              aria-label="Pausar la reproducción de voz"
              onClick={() => {
                voz.pausar();
                setAviso("Reproducción en pausa.");
              }}
              disabled={!voz.hablando || voz.enPausa}
              className="lexi-btn-secondary px-3 py-2"
            >
              <IconPause className="h-4 w-4" />
              Pausar
            </button>
            <button
              type="button"
              aria-label="Detener la reproducción de voz"
              onClick={() => {
                voz.detener();
                setAviso("Reproducción detenida.");
              }}
              className="lexi-btn-secondary px-3 py-2"
            >
              <IconStop className="h-4 w-4" />
              Detener
            </button>
            <label htmlFor="visual-speed" className="ml-auto text-xs font-semibold text-amber-900">
              Velocidad
            </label>
            <select
              id="visual-speed"
              value={velocidad}
              onChange={(event) => setVelocidad(Number(event.target.value))}
              className="lexi-input w-24 py-1.5"
            >
              {VELOCIDADES.map((value) => (
                <option key={value} value={value}>
                  {value.toFixed(1)}x
                </option>
              ))}
            </select>
          </div>
          <div className="rounded-xl bg-white/80 p-4 text-sm leading-relaxed text-slate-700 lexi-reading" role="region" aria-label="Texto original preparado para voz">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-amber-700">Texto original</p>
            {texto || "Escribe un texto académico en el panel izquierdo para escucharlo."}
          </div>
          <p role="status" aria-live="polite" className="mt-3 text-xs font-semibold text-amber-800">
            {aviso || (voz.hablando ? "Voz en reproducción" : "Listo para reproducir")}
          </p>
        </section>

        <section className="lexi-panel rounded-2xl border border-slate-200 p-5" aria-labelledby="visual-descripcion-title">
          <h4 id="visual-descripcion-title" className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <IconVolume className="h-4 w-4 text-amber-600" />
            Descripción accesible de imágenes y diagramas
          </h4>
          <label className="lexi-label" htmlFor="descripcion-grafica">
            Describe qué aparece, dónde está y qué significa
          </label>
          <textarea
            id="descripcion-grafica"
            value={descripcion}
            onChange={(event) => onDescripcionChange(event.target.value)}
            rows={6}
            maxLength={5000}
            placeholder="Ejemplo: Diagrama en estrella con un cortafuegos central y tres ramas de colores…"
            className="lexi-input resize-y"
          />
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4" role="region" aria-label="Vista limpia para lectores de pantalla">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Vista limpia</p>
            <p className="text-sm leading-relaxed text-slate-700">
              {descripcion || "Aún no hay descripción accesible. Tu texto aparecerá aquí sin elementos decorativos."}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
