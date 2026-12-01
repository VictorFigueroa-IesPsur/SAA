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
  const [grabandoServidor, setGrabandoServidor] = useState(false);
  const [transcribiendo, setTranscribiendo] = useState(false);
  const [aviso, setAviso] = useState("");
  const inicioRef = useRef(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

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

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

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

  const detenerTodo = () => {
    reconocimiento.detener();
    setModoSimulacion(false);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    mediaRecorderRef.current = null;
    setGrabandoServidor(false);
    setInterino("");
  };

  const transcribirBlob = async (blob: Blob) => {
    setTranscribiendo(true);
    setAviso("Transcribiendo audio en el servidor…");
    try {
      const form = new FormData();
      const ext = blob.type.includes("mp4") ? "m4a" : blob.type.includes("wav") ? "wav" : "webm";
      form.append("audio", blob, `grabacion.${ext}`);
      const respuesta = await fetch("/api/stt", { method: "POST", body: form });
      const datos = (await respuesta.json()) as { ok?: boolean; data?: { texto?: string; motor?: string }; error?: string };
      if (!respuesta.ok || !datos.ok || !datos.data?.texto) {
        throw new Error(datos.error || "No se pudo transcribir");
      }
      const segundos = Math.max(0, Math.round((Date.now() - inicioRef.current) / 1000));
      setLineas((actuales) => [...actuales, { marca: formatElapsed(segundos), texto: datos.data!.texto! }]);
      setAviso("Transcripción completada con Whisper.");
      onRegistrar(datos.data.motor ?? "groq-whisper");
    } catch (error) {
      const detalle = error instanceof Error ? error.message : "Error al transcribir";
      setAviso(detalle);
    } finally {
      setTranscribiendo(false);
    }
  };

  const iniciarGrabacionServidor = async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setAviso("Este navegador no permite grabar audio. Usa la simulación o el dictado del navegador.");
      return;
    }
    try {
      detenerTodo();
      setLineas([]);
      inicioRef.current = Date.now();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "";
      const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setGrabandoServidor(false);
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        chunksRef.current = [];
        if (blob.size > 1000) void transcribirBlob(blob);
        else setAviso("No se captó audio suficiente. Intenta hablar más cerca del micrófono.");
      };
      recorder.start(250);
      setGrabandoServidor(true);
      setAviso("Grabando audio… pulsa «Detener y transcribir» cuando termines.");
    } catch {
      setAviso("No se pudo acceder al micrófono. Revisa los permisos del navegador.");
    }
  };

  const detenerGrabacionServidor = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
  };

  const iniciarTiempoReal = () => {
    detenerTodo();
    setLineas([]);
    inicioRef.current = Date.now();
    const iniciado = reconocimiento.iniciar(agregarLinea);
    if (iniciado) {
      setAviso("Escuchando con el dictado del navegador (tiempo real).");
      onRegistrar("web-speech-stt");
    } else {
      setAviso("El dictado en tiempo real no está disponible en este navegador. Usa «Grabar y transcribir».");
    }
  };

  const activarSimulacion = () => {
    detenerTodo();
    setLineas([]);
    setIndiceSimulacion(0);
    inicioRef.current = Date.now();
    setModoSimulacion(true);
    setAviso("Simulando una clase magistral con marcas de tiempo.");
    onRegistrar("simulacion-clase");
  };

  const activo = reconocimiento.escuchando || modoSimulacion || grabandoServidor || transcribiendo;

  return (
    <div className="space-y-5" data-focus-block="true">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-100 text-sky-700">
            <IconEar className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-lg font-extrabold">Accesibilidad auditiva</h3>
            <p className="text-xs opacity-70">Grabación fiable con transcripción en servidor y opción en tiempo real</p>
          </div>
        </div>
        <span className="lexi-chip bg-sky-50 text-sky-800">Groq Whisper · es-ES</span>
      </header>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-sky-200 bg-sky-50/60 p-3">
        {!grabandoServidor ? (
          <button
            type="button"
            aria-label="Iniciar grabación de audio para transcribir"
            onClick={() => void iniciarGrabacionServidor()}
            disabled={transcribiendo || reconocimiento.escuchando || modoSimulacion}
            className="lexi-btn-primary px-3 py-2"
          >
            <IconMic className="h-4 w-4" />
            Grabar y transcribir
          </button>
        ) : (
          <button
            type="button"
            aria-label="Detener la grabación y transcribir el audio"
            onClick={detenerGrabacionServidor}
            className="lexi-btn px-3 py-2 bg-red-600 text-white"
          >
            <IconPause className="h-4 w-4" />
            Detener y transcribir
          </button>
        )}
        <button
          type="button"
          aria-label="Iniciar dictado en tiempo real del navegador"
          onClick={iniciarTiempoReal}
          disabled={activo}
          className="lexi-btn-secondary px-3 py-2"
        >
          <IconPlay className="h-4 w-4" />
          Tiempo real
        </button>
        <button
          type="button"
          aria-label="Detener la transcripción o grabación activa"
          onClick={() => {
            detenerTodo();
            setAviso("Transcripción detenida.");
          }}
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
          disabled={grabandoServidor || transcribiendo}
          className="lexi-btn-secondary px-3 py-2"
        >
          <IconVolume className="h-4 w-4" />
          Simular clase
        </button>
        <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-sky-800">
          <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${activo ? "bg-red-500 animate-lexi-pulse-soft" : "bg-slate-400"}`} />
          {transcribiendo ? "Transcribiendo" : grabandoServidor ? "Grabando" : reconocimiento.escuchando ? "Tiempo real" : "En espera"}
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="lexi-panel rounded-2xl border border-slate-200 p-5 lg:col-span-2" aria-labelledby="auditivo-transcripcion-title">
          <h4 id="auditivo-transcripcion-title" className="mb-3 flex items-center gap-2 text-sm font-bold">
            <IconMic className="h-4 w-4 text-sky-600" />
            Transcripción con marcas de tiempo
          </h4>
          <div role="log" aria-live="polite" aria-label="Subtítulos generados" className="h-56 space-y-2 overflow-y-auto rounded-xl bg-slate-950 p-4 text-sm text-slate-100">
            {lineas.length === 0 && !interino ? (
              <p className="text-slate-400">Graba tu voz y pulsa «Detener y transcribir», o usa «Tiempo real».</p>
            ) : null}
            {lineas.map((linea, index) => (
              <p key={`${linea.marca}-${index}`} className="flex gap-3 leading-relaxed">
                <span className="shrink-0 font-mono text-xs text-teal-300">[{linea.marca}]</span>
                <span>{linea.texto}</span>
              </p>
            ))}
            {interino ? <p className="text-teal-300">{interino}…</p> : null}
          </div>
          <p className="mt-3 text-xs opacity-70">Guardado para el material: {transcripcion ? `${transcripcion.length} caracteres` : "sin transcripción"}</p>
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