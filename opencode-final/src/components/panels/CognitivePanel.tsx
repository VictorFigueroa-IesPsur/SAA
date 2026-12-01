"use client";

import { useState } from "react";

import { IconBrain, IconCheck, IconPause, IconPlay, IconStop, IconVolume } from "@/components/Icons";
import { useSpeechSynthesis } from "@/components/hooks/useSpeechSynthesis";
import type { ResultadoSimplificacion } from "@/lib/types";

interface CognitivePanelProps {
  resultado: ResultadoSimplificacion;
  onRegistrar: () => void;
}

export function CognitivePanel({ resultado, onRegistrar }: CognitivePanelProps) {
  const voz = useSpeechSynthesis();
  const [velocidad, setVelocidad] = useState(1);
  const [pasoActual, setPasoActual] = useState(-1);
  const [leyendo, setLeyendo] = useState(false);

  const leerDesde = (indice: number) => {
    if (indice >= resultado.pasos.length) {
      setLeyendo(false);
      setPasoActual(-1);
      return;
    }
    setPasoActual(indice);
    voz.hablar(resultado.pasos[indice], velocidad, () => leerDesde(indice + 1));
  };

  const iniciarLectura = () => {
    if (!voz.soportado || resultado.pasos.length === 0) return;
    setLeyendo(true);
    leerDesde(0);
    onRegistrar();
  };

  const detenerLectura = () => {
    voz.detener();
    setLeyendo(false);
    setPasoActual(-1);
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
    <div className="space-y-5" data-focus-block="true">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
            <IconBrain className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Accesibilidad cognitiva</h3>
            <p className="text-xs text-slate-500">Lectura Fácil UNE 153101 EX · pasos accionables</p>
          </div>
        </div>
        <span className="lexi-chip bg-emerald-50 text-emerald-800">Motor algorítmico local</span>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <MiniMetrica titulo="Palabras originales" valor={String(resultado.palabrasOriginales)} />
        <MiniMetrica titulo="Tras simplificar" valor={String(resultado.palabrasSimplificadas)} />
        <MiniMetrica titulo="Reducción léxica" valor={`${reduccion}%`} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="lexi-panel rounded-2xl border border-emerald-200 bg-emerald-50/40 p-5" aria-labelledby="cognitivo-texto-title">
          <h4 id="cognitivo-texto-title" className="mb-3 flex items-center gap-2 text-sm font-bold text-emerald-900">
            <IconCheck className="h-4 w-4" />
            Versión en Lectura Fácil
          </h4>
          <p className="lexi-reading text-sm leading-7 text-slate-800">
            {resultado.texto || "Escribe texto académico para generar la versión simplificada."}
          </p>
          {resultado.glosario.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-emerald-800">Glosario aclaratorio</p>
              <dl className="space-y-2">
                {resultado.glosario.map((termino) => (
                  <div key={termino.termino} className="rounded-lg bg-white/80 p-3">
                    <dt className="text-sm font-bold text-slate-900">{termino.termino}</dt>
                    <dd className="text-xs text-slate-600">{termino.explicacion}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </section>

        <section className="lexi-panel rounded-2xl border border-slate-200 p-5" aria-labelledby="cognitivo-pasos-title">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h4 id="cognitivo-pasos-title" className="text-sm font-bold text-slate-900">Pasos numerados accionables</h4>
            <div className="flex items-center gap-2">
              <label htmlFor="cognitivo-speed" className="text-xs font-semibold text-slate-600">Velocidad</label>
              <select
                id="cognitivo-speed"
                value={velocidad}
                onChange={(event) => setVelocidad(Number(event.target.value))}
                className="lexi-input w-20 py-1"
              >
                <option value={0.8}>0.8x</option>
                <option value={1}>1.0x</option>
                <option value={1.2}>1.2x</option>
              </select>
              <button
                type="button"
                aria-label="Iniciar lectura guiada paso a paso"
                onClick={iniciarLectura}
                disabled={leyendo}
                className="lexi-btn-primary px-2.5 py-1.5"
              >
                <IconPlay className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Pausar la lectura guiada"
                onClick={() => {
                  voz.pausar();
                }}
                disabled={!voz.hablando || voz.enPausa}
                className="lexi-btn-secondary px-2.5 py-1.5"
              >
                <IconPause className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Detener la lectura guiada"
                onClick={detenerLectura}
                className="lexi-btn-secondary px-2.5 py-1.5"
              >
                <IconStop className="h-4 w-4" />
              </button>
            </div>
          </div>
          <ol className="space-y-3" aria-live="polite">
            {resultado.pasos.length === 0 ? (
              <li className="text-sm text-slate-500">Los pasos aparecerán automáticamente.</li>
            ) : (
              resultado.pasos.map((paso, index) => (
                <li
                  key={paso}
                  className={`flex gap-3 rounded-xl border p-3 text-sm leading-relaxed transition ${
                    pasoActual === index
                      ? "border-teal-500 bg-teal-50 text-teal-950 ring-2 ring-teal-200"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-700 text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <span>{paso.replace(/^Paso \d+:\s*/, "")}</span>
                </li>
              ))
            )}
          </ol>
          <p className="mt-4 flex items-center gap-2 text-xs font-semibold text-emerald-800">
            <IconVolume className="h-4 w-4" />
            {leyendo ? `Leyendo paso ${pasoActual + 1} de ${resultado.pasos.length}` : "Lectura guiada disponible"}
          </p>
        </section>
      </div>
    </div>
  );
}

function MiniMetrica({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <p className="text-2xl font-black tabular-nums text-slate-900">{valor}</p>
      <p className="text-xs text-slate-500">{titulo}</p>
    </div>
  );
}
