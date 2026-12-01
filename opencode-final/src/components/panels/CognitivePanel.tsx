"use client";

import { useState } from "react";

import { IconBrain, IconCheck, IconPause, IconPlay, IconStop, IconVolume } from "@/components/Icons";
import { useAudioPlayer } from "@/components/hooks/useAudioPlayer";
import type { ResultadoSimplificacion } from "@/lib/types";

interface CognitivePanelProps {
  resultado: ResultadoSimplificacion;
  textoOriginal: string;
  onRegistrar: () => void;
}

export function CognitivePanel({ resultado, textoOriginal, onRegistrar }: CognitivePanelProps) {
  const audio = useAudioPlayer();
  const [pasoActual, setPasoActual] = useState(-1);
  const [leyendo, setLeyendo] = useState(false);

  const leerDesde = (indice: number) => {
    if (indice >= resultado.pasos.length) {
      setLeyendo(false);
      setPasoActual(-1);
      return;
    }
    setPasoActual(indice);
    setLeyendo(true);
    audio.reproducir(resultado.pasos[indice], () => leerDesde(indice + 1));
  };

  const iniciarLectura = () => {
    if (resultado.pasos.length === 0) return;
    leerDesde(0);
    onRegistrar();
  };

  const detenerLectura = () => {
    audio.detener();
    setLeyendo(false);
    setPasoActual(-1);
  };

  const pausarOContinuar = () => {
    if (audio.enPausa) {
      audio.reanudar();
      setLeyendo(true);
    } else {
      audio.pausar();
      setLeyendo(false);
    }
  };

  const reduccion =
    resultado.palabrasOriginales > 0
      ? Math.max(
          0,
          Math.round(
            ((resultado.palabrasOriginales - resultado.palabrasSimplificadas) /
              resultado.palabrasOriginales) *
              100,
          ),
        )
      : 0;

  return (
    <div className="lexi-cognitive" data-focus-block="true">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-100 text-emerald-800">
            <IconBrain className="h-6 w-6" />
          </span>
          <div>
            <h3 className="text-xl font-black">Simplificar y espaciar</h3>
            <p className="text-sm opacity-75">Menos palabras por idea, más espacio entre ideas · Lectura Fácil UNE 153101 EX</p>
          </div>
        </div>
        <span className="lexi-chip bg-emerald-50 text-emerald-900">Motor local · sin APIs</span>
      </header>

      <section className="lexi-card border-l-8 border-emerald-700 p-6" aria-labelledby="cognitivo-ideas-title">
        <h4 id="cognitivo-ideas-title" className="text-lg font-black">Ideas clave</h4>
        <p className="mt-1 text-sm opacity-75">Si solo pudieras recordar tres cosas, serían estas.</p>
        {resultado.ideasClave.length === 0 ? (
          <p className="mt-5 text-sm opacity-70">Escribe texto académico para generar las ideas clave.</p>
        ) : (
          <ol className="mt-5 grid gap-4">
            {resultado.ideasClave.map((idea, indice) => (
              <li key={`${idea}-${indice}`} className="lexi-idea-card">
                <span className="lexi-idea-num" aria-hidden="true">{indice + 1}</span>
                <p className="min-w-0 flex-1 text-base font-bold leading-relaxed">{idea}</p>
                <button
                  type="button"
                  aria-label={`Escuchar la idea clave ${indice + 1}: ${idea}`}
                  onClick={() => {
                    setLeyendo(false);
                    setPasoActual(-1);
                    audio.reproducir(idea);
                    onRegistrar();
                  }}
                  className="lexi-btn-secondary shrink-0 px-3 text-xs"
                >
                  <IconVolume className="h-4 w-4" /> Escuchar
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="lexi-card p-6" aria-labelledby="cognitivo-texto-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h4 id="cognitivo-texto-title" className="flex items-center gap-2 text-lg font-black">
            <IconCheck className="h-5 w-5 text-emerald-700" />
            Texto en Lectura Fácil
          </h4>
          <span className="lexi-chip bg-slate-100 text-slate-800">
            {resultado.palabrasOriginales} → {resultado.palabrasSimplificadas} palabras · {reduccion}% menos
          </span>
        </div>
        <p className="mt-5 text-lg leading-[1.9]">{resultado.texto || "El texto simplificado aparecerá aquí."}</p>

        {resultado.glosario.length > 0 && (
          <div className="mt-6 border-t pt-5" style={{ borderColor: "var(--border-subtle)" }}>
            <p className="mb-3 text-sm font-black">Palabras difíciles, explicadas fácil</p>
            <dl className="grid gap-3">
              {resultado.glosario.map((termino) => (
                <div key={termino.termino} className="rounded-2xl p-4" style={{ background: "var(--bg-surface-alt)" }}>
                  <dt className="text-sm font-black">{termino.termino}</dt>
                  <dd className="mt-1 text-sm opacity-80">{termino.explicacion}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {textoOriginal.trim() && (
          <details className="mt-6 border-t pt-5" style={{ borderColor: "var(--border-subtle)" }}>
            <summary className="cursor-pointer text-sm font-bold opacity-75">Ver el texto original completo</summary>
            <p className="mt-4 text-sm leading-relaxed opacity-80">{textoOriginal}</p>
          </details>
        )}
      </section>

      <section className="lexi-card p-6" aria-labelledby="cognitivo-pasos-title">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h4 id="cognitivo-pasos-title" className="text-lg font-black">Pasos, uno por uno</h4>
            <p className="text-sm opacity-75">Cada paso es una acción corta. Avanza sin prisa.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-label="Iniciar lectura guiada paso a paso"
              onClick={iniciarLectura}
              disabled={(leyendo && !audio.enPausa) || resultado.pasos.length === 0}
              className="lexi-btn-primary px-3"
            >
              <IconPlay className="h-4 w-4" /> Leer pasos
            </button>
            <button
              type="button"
              aria-label={audio.enPausa ? "Continuar la lectura guiada" : "Pausar la lectura guiada"}
              onClick={pausarOContinuar}
              disabled={!audio.reproduciendo}
              className="lexi-btn-secondary px-3"
            >
              {audio.enPausa ? <IconPlay className="h-4 w-4" /> : <IconPause className="h-4 w-4" />}
              {audio.enPausa ? "Continuar" : "Pausar"}
            </button>
            <button
              type="button"
              aria-label="Detener la lectura guiada"
              onClick={detenerLectura}
              disabled={!audio.reproduciendo && pasoActual < 0}
              className="lexi-btn-secondary px-3"
            >
              <IconStop className="h-4 w-4" /> Detener
            </button>
          </div>
        </div>

        <ol className="grid gap-4" aria-live="polite">
          {resultado.pasos.length === 0 ? (
            <li className="text-sm opacity-70">Los pasos aparecerán automáticamente.</li>
          ) : (
            resultado.pasos.map((paso, indice) => (
              <li
                key={`${paso}-${indice}`}
                className={`flex min-h-20 items-start gap-4 rounded-3xl border p-5 transition ${
                  pasoActual === indice ? "ring-4 ring-emerald-300" : ""
                }`}
                style={{
                  borderColor: pasoActual === indice ? "#15803d" : "var(--border-subtle)",
                  background: "var(--bg-surface)",
                }}
              >
                <span
                  aria-hidden="true"
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-emerald-700 text-base font-black text-white"
                >
                  {indice + 1}
                </span>
                <p className="min-w-0 flex-1 text-base font-semibold leading-relaxed">
                  {paso.replace(/^Paso \d+:\s*/, "")}
                </p>
                <button
                  type="button"
                  aria-label={`Escuchar el paso ${indice + 1}`}
                  onClick={() => {
                    setLeyendo(false);
                    setPasoActual(indice);
                    audio.reproducir(paso, () => setPasoActual(-1));
                    onRegistrar();
                  }}
                  className="lexi-btn-secondary shrink-0 px-3 text-xs"
                >
                  <IconVolume className="h-4 w-4" /> Escuchar
                </button>
              </li>
            ))
          )}
        </ol>

        <p role="status" aria-live="polite" className="mt-5 flex items-center gap-2 text-sm font-bold opacity-75">
          <IconVolume className="h-4 w-4" />
          {leyendo && pasoActual >= 0 ? `Leyendo paso ${pasoActual + 1} de ${resultado.pasos.length}` : "Lectura guiada disponible"}
        </p>
      </section>
    </div>
  );
}