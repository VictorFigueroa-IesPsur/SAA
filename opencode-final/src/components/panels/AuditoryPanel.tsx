"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { IconEar, IconMic, IconPause, IconPlay, IconVolume } from "@/components/Icons";
import { useSpeechRecognition } from "@/components/hooks/useSpeechRecognition";
import { buildTranscriptSummary, formatElapsed, SIMULATED_CLASS_LINES } from "@/lib/lexi";
import type { LineaTranscripcion } from "@/lib/types";

interface AuditoryPanelProps {
  transcripcion: string;
  onTranscripcionChange: (valor: string) => void;
  onRegistrar: (motor: string) => void;
}

export function AuditoryPanel({ transcripcion, onTranscripcionChange, onRegistrar }: AuditoryPanelProps) {
  const reconocimiento = useSpeechRecognition();
  const [lineas, setLineas] = useState<LineaTranscripcion[]>([]);
  const [interino, setInterino] = useState("");
  const [modoSimulacion, setModoSimulacion] = useState(false);
  const [indiceSimulacion, setIndiceSimulacion] = useState(0);
  const [aviso, setAviso] = useState("");
  const inicioRef = useRef(0);

  useEffect(() => {
    onTranscripcionChange(lineas.map((linea) => `[${linea.marca}] ${linea.texto}`).join("\n"));
  }, [lineas, onTranscripcionChange]);

  useEffect(() => {
    if (!modoSimulacion || indiceSimulacion >= SIMULATED_CLASS_LINES.length) return;
    const temporizador = setTimeout(() => {
      const marca = formatElapsed(indiceSimulacion * 3);
      setLineas((actuales) => [
        ...actuales,
        { marca, texto: SIMULATED_CLASS_LINES[indiceSimulacion] },
      ]);
      setIndiceSimulacion((actual) => actual + 1);
    }, 1600);
    return () => clearTimeout(temporizador);
  }, [modoSimulacion, indiceSimulacion]);

  const resumen = useMemo(() => buildTranscriptSummary(lineas), [lineas]);

  const agregarLinea = (texto: string, final: boolean) => {
    if (!final) {
      setInterino(texto);
      return;
    }
    const limpio = texto.trim();
    if (!limpio) return;
    const segundos = Math.max(0, Math.round((Date.now() - inicioRef.current) / 1000));
    setLineas((actuales) => [...actuales, { marca: formatElapsed(segundos), texto: limpio }]);
    setInterino("");
  };

  const iniciar = () => {
    inicioRef.current = Date.now();
    setLineas([]);
    setIndiceSimulacion(0);
    const iniciado = !modoSimulacion && reconocimiento.iniciar(agregarLinea);
    if (iniciado) {
      setAviso("Escuchando el micrófono en español (es-ES).");
      onRegistrar("web-speech-stt");
    } else {
      setModoSimulacion(true);
      setAviso("Micrófono no disponible: se activó la simulación de clase magistral.");
      onRegistrar("simulacion-clase");
    }
  };

  const detener = () => {
    reconocimiento.detener();
    setModoSimulacion(false);
    setInterino("");
    setAviso("Transcripción detenida.");
  };

  const activarSimulacion = () => {
    detener();
    setLineas([]);
    setIndiceSimulacion(0);
    inicioRef.current = Date.now();
    setModoSimulacion(true);
    setAviso("Simulando una clase magistral con marcas de tiempo.");
    onRegistrar("simulacion-clase");
  };

  const activo = reconocimiento.escuchando || modoSimulacion;

  return (
    <div className="space-y-5" data-focus-block="true">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-100 text-sky-700">
            <IconEar className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Accesibilidad auditiva</h3>
            <p className="text-xs text-slate-500">Subtítulos en tiempo real, marcas de tiempo y resumen</p>
          </div>
        </div>
        <span className="lexi-chip bg-sky-50 text-sky-800">SpeechRecognition · es-ES</span>
      </header>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-sky-200 bg-sky-50/60 p-3">
        <button
          type="button"
          aria-label="Iniciar la transcripción de voz en tiempo real"
          onClick={iniciar}
          disabled={activo}
          className="lexi-btn-primary px-3 py-2"
        >
          <IconPlay className="h-4 w-4" />
          Transcribir
        </button>
        <button
          type="button"
          aria-label="Detener la transcripción de voz"
          onClick={detener}
          disabled={!activo}
          className="lexi-btn-secondary px-3 py-2"
        >
          <IconPause className="h-4 w-4" />
          Detener
        </button>
        <button
          type="button"
          aria-label="Simular una clase magistral sin micrófono"
          onClick={activarSimulacion}
          className="lexi-btn-secondary px-3 py-2"
        >
          <IconVolume className="h-4 w-4" />
          Simular clase
        </button>
        <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-sky-800">
          <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${activo ? "bg-red-500 animate-lexi-pulse-soft" : "bg-slate-400"}`} />
          {activo ? "Grabando" : "En espera"}
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="lexi-panel rounded-2xl border border-slate-200 p-5 lg:col-span-2" aria-labelledby="auditivo-transcripcion-title">
          <h4 id="auditivo-transcripcion-title" className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <IconMic className="h-4 w-4 text-sky-600" />
            Transcripción con marcas de tiempo
          </h4>
          <div role="log" aria-live="polite" aria-label="Subtítulos generados" className="h-56 space-y-2 overflow-y-auto rounded-xl bg-slate-950 p-4 text-sm text-slate-100">
            {lineas.length === 0 && !interino ? (
              <p className="text-slate-400">Los subtítulos aparecerán aquí mientras habla el docente.</p>
            ) : null}
            {lineas.map((linea, index) => (
              <p key={`${linea.marca}-${index}`} className="flex gap-3 leading-relaxed">
                <span className="shrink-0 font-mono text-xs text-teal-300">[{linea.marca}]</span>
                <span>{linea.texto}</span>
              </p>
            ))}
            {interino ? <p className="text-teal-300">{interino}…</p> : null}
          </div>
          <p className="mt-3 text-xs text-slate-500">Guardado para el material: {transcripcion ? `${transcripcion.length} caracteres` : "sin transcripción"}</p>
        </section>

        <section className="lexi-panel rounded-2xl border border-sky-200 bg-sky-50/40 p-5" aria-labelledby="auditivo-resumen-title">
          <h4 id="auditivo-resumen-title" className="mb-3 text-sm font-bold text-sky-900">
            Resumen estructurado automático
          </h4>
          {resumen.length === 0 ? (
            <p className="text-xs text-slate-600">El resumen se genera a partir de las palabras más repetidas de la clase.</p>
          ) : (
            <>
              <p className="mb-2 text-xs font-semibold text-sky-800">Ideas clave detectadas</p>
              <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
                {resumen.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            </>
          )}
          <div className="mt-4 rounded-xl bg-white/80 p-3" role="status" aria-live="polite">
            <p className="text-xs font-semibold text-sky-900">{aviso || reconocimiento.error || "Listo para capturar audio"}</p>
          </div>
        </section>
      </div>
    </div>
  );
}
