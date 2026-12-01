"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { IconEar, IconMic, IconPause, IconPlay, IconVolume } from "@/components/Icons";
import { buildTranscriptSummary, formatElapsed, SIMULATED_CLASS_LINES } from "@/lib/lexi";
import type { LineaTranscripcion } from "@/lib/types";

interface AuditoryPanelProps {
  transcripcion: string;
  onTranscripcionChange: (valor: string) => void;
  onRegistrar: (motor: string) => void;
}

export function AuditoryPanel({ transcripcion, onTranscripcionChange, onRegistrar }: AuditoryPanelProps) {
  const [lineas, setLineas] = useState<LineaTranscripcion[]>([]);
  const [modoSimulacion, setModoSimulacion] = useState(false);
  const [indiceSimulacion, setIndiceSimulacion] = useState(0);
  const [grabando, setGrabando] = useState(false);
  const [tiempoReal, setTiempoReal] = useState(false);
  const [transcribiendo, setTranscribiendo] = useState(false);
  const [aviso, setAviso] = useState("");
  const inicioRef = useRef(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const tiempoRealRef = useRef(false);
  const detenerSolicitadoRef = useRef(false);

  useEffect(() => {
    onTranscripcionChange(lineas.map((linea) => `[${linea.marca}] ${linea.texto}`).join("\n"));
  }, [lineas, onTranscripcionChange]);

  useEffect(() => {
    if (!modoSimulacion || indiceSimulacion >= SIMULATED_CLASS_LINES.length) return;
    const temporizador = setTimeout(() => {
      const marca = formatElapsed(indiceSimulacion * 3);
      setLineas((actuales) => [...actuales, { marca, texto: SIMULATED_CLASS_LINES[indiceSimulacion] }]);
      setIndiceSimulacion((actual) => actual + 1);
    }, 1600);
    return () => clearTimeout(temporizador);
  }, [modoSimulacion, indiceSimulacion]);

  useEffect(() => {
    return () => {
      tiempoRealRef.current = false;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const resumen = useMemo(() => buildTranscriptSummary(lineas), [lineas]);

  const limpiarGrabacion = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try { mediaRecorderRef.current.stop(); } catch { /* ya parado */ }
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    mediaRecorderRef.current = null;
    chunksRef.current = [];
    setGrabando(false);
  };

  const detenerTodo = () => {
    detenerSolicitadoRef.current = true;
    tiempoRealRef.current = false;
    setTiempoReal(false);
    setModoSimulacion(false);
    limpiarGrabacion();
  };

  const transcribirBlob = async (blob: Blob, motor: string) => {
    if (blob.size < 1000) return false;
    setTranscribiendo(true);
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
      onRegistrar(datos.data.motor ?? motor);
      return true;
    } catch (error) {
      const detalle = error instanceof Error ? error.message : "Error al transcribir";
      setAviso(detalle);
      return false;
    } finally {
      setTranscribiendo(false);
    }
  };

  const crearRecorder = (stream: MediaStream) => {
    const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
      ? "audio/webm;codecs=opus"
      : MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "";
    return mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
  };

  const iniciarGrabacionSimple = async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setAviso("Este navegador no permite grabar audio.");
      return;
    }
    try {
      detenerTodo();
      detenerSolicitadoRef.current = false;
      setLineas([]);
      inicioRef.current = Date.now();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const recorder = crearRecorder(stream);
      mediaRecorderRef.current = recorder;
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setGrabando(false);
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        chunksRef.current = [];
        if (blob.size > 1000) {
          setAviso("Transcribiendo audio con Groq Whisper…");
          const ok = await transcribirBlob(blob, "groq-whisper-large-v3-turbo");
          if (ok) setAviso("Transcripción completada.");
        } else {
          setAviso("No se captó audio suficiente.");
        }
      };
      recorder.start(250);
      setGrabando(true);
      setAviso("Grabando… pulsa «Detener y transcribir» cuando termines.");
    } catch {
      setAviso("No se pudo acceder al micrófono. Revisa los permisos.");
    }
  };

  const detenerGrabacionSimple = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
  };

  const iniciarTiempoReal = async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setAviso("Este navegador no permite grabar audio.");
      return;
    }
    try {
      detenerTodo();
      detenerSolicitadoRef.current = false;
      tiempoRealRef.current = true;
      setTiempoReal(true);
      setLineas([]);
      inicioRef.current = Date.now();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setAviso("Tiempo real con Groq: transcribiendo cada pocos segundos…");
      onRegistrar("groq-whisper-tiempo-real");

      const grabarSegmento = () => {
        if (!tiempoRealRef.current || !streamRef.current) return;
        const recorder = crearRecorder(streamRef.current);
        mediaRecorderRef.current = recorder;
        chunksRef.current = [];
        recorder.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
        recorder.onstop = async () => {
          const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
          chunksRef.current = [];
          if (blob.size > 1000 && tiempoRealRef.current) {
            setAviso("Transcribiendo segmento…");
            const ok = await transcribirBlob(blob, "groq-whisper-tiempo-real");
            if (ok && tiempoRealRef.current) setAviso("Escuchando en tiempo real con Groq…");
          }
          if (tiempoRealRef.current && streamRef.current) {
            setTimeout(grabarSegmento, 250);
          } else {
            streamRef.current?.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
            setGrabando(false);
            setTiempoReal(false);
          }
        };
        recorder.start(250);
        setGrabando(true);
        setTimeout(() => {
          if (recorder.state !== "inactive") recorder.stop();
        }, 4500);
      };

      grabarSegmento();
    } catch {
      tiempoRealRef.current = false;
      setTiempoReal(false);
      setAviso("No se pudo acceder al micrófono. Revisa los permisos.");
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

  const activo = modoSimulacion || grabando || tiempoReal || transcribiendo;

  return (
    <div className="space-y-5" data-focus-block="true">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-100 text-sky-700">
            <IconEar className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-lg font-extrabold">Accesibilidad auditiva</h3>
            <p className="text-xs opacity-70">Transcripción con Groq Whisper, en bloques o en tiempo real</p>
          </div>
        </div>
        <span className="lexi-chip bg-sky-50 text-sky-800">Groq Whisper · es-ES</span>
      </header>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-sky-200 bg-sky-50/60 p-3">
        {!grabando && !tiempoReal ? (
          <button
            type="button"
            aria-label="Iniciar grabación de audio para transcribir"
            onClick={() => void iniciarGrabacionSimple()}
            disabled={transcribiendo || modoSimulacion}
            className="lexi-btn-primary px-3 py-2"
          >
            <IconMic className="h-4 w-4" />
            Grabar y transcribir
          </button>
        ) : !tiempoReal ? (
          <button
            type="button"
            aria-label="Detener la grabación y transcribir el audio"
            onClick={detenerGrabacionSimple}
            className="lexi-btn px-3 py-2 bg-red-600 text-white"
          >
            <IconPause className="h-4 w-4" />
            Detener y transcribir
          </button>
        ) : null}

        {!tiempoReal ? (
          <button
            type="button"
            aria-label="Iniciar transcripción en tiempo real con Groq"
            onClick={() => void iniciarTiempoReal()}
            disabled={grabando || transcribiendo || modoSimulacion}
            className="lexi-btn-secondary px-3 py-2"
          >
            <IconPlay className="h-4 w-4" />
            Tiempo real
          </button>
        ) : (
          <button
            type="button"
            aria-label="Detener la transcripción en tiempo real"
            onClick={() => { detenerTodo(); setAviso("Tiempo real detenido."); }}
            className="lexi-btn px-3 py-2 bg-red-600 text-white"
          >
            <IconPause className="h-4 w-4" />
            Detener tiempo real
          </button>
        )}

        <button
          type="button"
          aria-label="Detener la transcripción o grabación activa"
          onClick={() => { detenerTodo(); setAviso("Transcripción detenida."); }}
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
          disabled={grabando || tiempoReal || transcribiendo}
          className="lexi-btn-secondary px-3 py-2"
        >
          <IconVolume className="h-4 w-4" />
          Simular clase
        </button>
        <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-sky-800">
          <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${activo ? "bg-red-500 animate-lexi-pulse-soft" : "bg-slate-400"}`} />
          {transcribiendo ? "Transcribiendo" : tiempoReal ? "Tiempo real" : grabando ? "Grabando" : "En espera"}
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="lexi-panel rounded-2xl border border-slate-200 p-5 lg:col-span-2" aria-labelledby="auditivo-transcripcion-title">
          <h4 id="auditivo-transcripcion-title" className="mb-3 flex items-center gap-2 text-sm font-bold">
            <IconMic className="h-4 w-4 text-sky-600" />
            Transcripción con marcas de tiempo
          </h4>
          <div role="log" aria-live="polite" aria-label="Subtítulos generados" className="h-56 space-y-2 overflow-y-auto rounded-xl bg-slate-950 p-4 text-sm text-slate-100">
            {lineas.length === 0 ? (
              <p className="text-slate-400">Usa «Grabar y transcribir» o «Tiempo real» para capturar la voz con Groq Whisper.</p>
            ) : null}
            {lineas.map((linea, index) => (
              <p key={`${linea.marca}-${index}`} className="flex gap-3 leading-relaxed">
                <span className="shrink-0 font-mono text-xs text-teal-300">[{linea.marca}]</span>
                <span>{linea.texto}</span>
              </p>
            ))}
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
            <p className="text-xs font-semibold text-sky-900">{aviso || "Listo para capturar audio"}</p>
          </div>
        </section>
      </div>
    </div>
  );
}