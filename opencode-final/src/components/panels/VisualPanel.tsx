"use client";

import { useState } from "react";

import { IconEye, IconPause, IconPlay, IconStop, IconVolume } from "@/components/Icons";
import { useAudioPlayer } from "@/components/hooks/useAudioPlayer";

interface VisualPanelProps {
  texto: string;
  descripcion: string;
  onDescripcionChange: (valor: string) => void;
  onRegistrar: () => void;
}

export function VisualPanel({ texto, descripcion, onDescripcionChange, onRegistrar }: VisualPanelProps) {
  const [aviso, setAviso] = useState("");
  const audio = useAudioPlayer();

  const reproducir = () => {
    const contenido = [texto, descripcion ? `Descripción del recurso: ${descripcion}` : ""]
      .filter(Boolean)
      .join(". ")
      .trim();
    if (!contenido) {
      setAviso("Escribe texto o añade una descripción para poder reproducirlo.");
      return;
    }
    audio.reproducir(contenido, () => setAviso("Reproducción finalizada."));
    setAviso("Reproduciendo el material en voz alta.");
    onRegistrar();
  };

  const pausarOContinuar = () => {
    if (audio.enPausa) {
      audio.reanudar();
      setAviso("Reproducción reanudada.");
      return;
    }
    audio.pausar();
    setAviso("Reproducción en pausa.");
  };

  return (
    <div className="space-y-5" data-focus-block="true">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-amber-700">
            <IconEye className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-lg font-extrabold">Accesibilidad visual</h3>
            <p className="text-xs opacity-70">Voz online MP3 y descripción accesible de recursos</p>
          </div>
        </div>
        <span className="lexi-chip bg-amber-50 text-amber-800">Voz local con respaldo</span>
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
              aria-label={audio.enPausa ? "Continuar la reproducción de voz" : "Pausar la reproducción de voz"}
              onClick={pausarOContinuar}
              disabled={!audio.reproduciendo}
              className="lexi-btn-secondary px-3 py-2"
            >
              {audio.enPausa ? <IconPlay className="h-4 w-4" /> : <IconPause className="h-4 w-4" />}
              {audio.enPausa ? "Continuar" : "Pausar"}
            </button>
            <button
              type="button"
              aria-label="Detener la reproducción de voz"
              onClick={() => {
                audio.detener();
                setAviso("Reproducción detenida.");
              }}
              disabled={!audio.reproduciendo}
              className="lexi-btn-secondary px-3 py-2"
            >
              <IconStop className="h-4 w-4" />
              Detener
            </button>
          </div>
          <div className="rounded-xl bg-white/80 p-4 text-sm leading-relaxed lexi-reading" role="region" aria-label="Texto original preparado para voz">
            <p className="mb-2 text-xs font-bold uppercase tracking-wide text-amber-700">Texto original</p>
            {texto || "Escribe un texto académico en el panel de contenido docente para escucharlo."}
          </div>
          <p role="status" aria-live="polite" className="mt-3 text-xs font-semibold text-amber-800">
            {aviso || "Listo para reproducir"}
          </p>
        </section>

        <section className="lexi-panel rounded-2xl border border-slate-200 p-5" aria-labelledby="visual-descripcion-title">
          <h4 id="visual-descripcion-title" className="mb-3 flex items-center gap-2 text-sm font-bold">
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
            <p className="mb-2 text-xs font-bold uppercase tracking-wide opacity-60">Vista limpia</p>
            <p className="text-sm leading-relaxed">
              {descripcion || "Aún no hay descripción accesible. Tu texto aparecerá aquí sin elementos decorativos."}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}