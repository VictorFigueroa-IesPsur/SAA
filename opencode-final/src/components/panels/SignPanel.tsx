"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { IconCamera, IconCheck, IconHands, IconMic, IconPause, IconPlay, IconStop, IconVolume } from "@/components/Icons";
/* eslint-disable @next/next/no-img-element */
import { useSpeechRecognition } from "@/components/hooks/useSpeechRecognition";
import { textToGlosses } from "@/lib/lexi";
import type { Signo } from "@/lib/types";

interface SignPanelProps {
  signos: Signo[];
  textoBase: string;
  onRegistrar: (modulo: "signos_a_voz" | "voz_a_signos", motor: string) => void;
}

export function SignPanel({ signos, textoBase, onRegistrar }: SignPanelProps) {
  const dictado = useSpeechRecognition();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const hablarVoz = useCallback((texto: string) => {
    const limpio = texto.trim();
    if (!limpio) return;
    audioRef.current?.pause();
    const audio = new Audio(`/api/tts?q=${encodeURIComponent(limpio.slice(0, 300))}`);
    audioRef.current = audio;
    void audio.play().catch(() => undefined);
  }, []);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [estadoCamara, setEstadoCamara] = useState<"inactiva" | "activa" | "sin-camara">("inactiva");
  const [mensajeCamara, setMensajeCamara] = useState("");
  const [gestoSeleccionado, setGestoSeleccionado] = useState<number>(0);
  const [deteccionContinua, setDeteccionContinua] = useState(false);
  const [textoSignos, setTextoSignos] = useState(textoBase);
  const [glosaActual, setGlosaActual] = useState(-1);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [velocidad, setVelocidad] = useState(1);

  const gestos = useMemo(() => signos.slice(0, 12), [signos]);
  const glosas = useMemo(() => textToGlosses(textoSignos, signos), [textoSignos, signos]);
  const glosaVisible = glosas[glosaActual >= 0 ? glosaActual : 0] ?? glosas[0] ?? null;

  useEffect(() => {
    setTextoSignos(textoBase);
    setGlosaActual(-1);
    setReproduciendo(false);
  }, [textoBase]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!estadoCamaraActivo() || !deteccionContinua || gestos.length === 0) return;
    const temporizador = setInterval(() => {
      const indice = (gestoSeleccionado + 1) % gestos.length;
      setGestoSeleccionado(indice);
      hablarVoz(gestos[indice].palabra_clave);
    }, 3200);
    return () => clearInterval(temporizador);
    function estadoCamaraActivo() {
      return estadoCamara === "activa";
    }
  }, [deteccionContinua, estadoCamara, gestoSeleccionado, gestos, hablarVoz]);

  useEffect(() => {
    if (!reproduciendo || glosas.length === 0) return;
    const temporizador = setTimeout(() => {
      setGlosaActual((actual) => {
        if (actual + 1 >= glosas.length) {
          setReproduciendo(false);
          return -1;
        }
        return actual + 1;
      });
    }, Math.round(1200 / velocidad));
    return () => clearTimeout(temporizador);
  }, [reproduciendo, glosaActual, glosas.length, velocidad]);

  const iniciarCamara = async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setEstadoCamara("sin-camara");
      setMensajeCamara("Este equipo no expone cámara. Puedes usar el simulador de gestos.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setEstadoCamara("activa");
      setMensajeCamara("Cámara activa. Encuadra manos y rostro dentro de la guía.");
      onRegistrar("signos_a_voz", "mediapipe-camara");
    } catch {
      setEstadoCamara("sin-camara");
      setMensajeCamara("No se pudo acceder a la cámara. El simulador de gestos sigue disponible.");
    }
  };

  const detenerCamara = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setEstadoCamara("inactiva");
    setDeteccionContinua(false);
    setMensajeCamara("Cámara desactivada.");
  };

  const locutarGesto = () => {
    const signo = gestos[gestoSeleccionado];
    if (!signo) return;
    hablarVoz(signo.palabra_clave);
    setMensajeCamara(`Gesto detectado: ${signo.glosa_lse}. Locutando en español.`);
    onRegistrar("signos_a_voz", "gesto-simulado");
  };

  const iniciarDictado = () => {
    if (!dictado.soportado) {
      setMensajeCamara("El dictado no está disponible; escribe la frase manualmente.");
      return;
    }
    dictado.iniciar((texto, final) => {
      if (final) setTextoSignos((actual) => `${actual} ${texto}`.trim());
    });
  };

  const reproducir = () => {
    if (glosas.length === 0) return;
    if (!reproduciendo && glosaActual < 0) {
      setGlosaActual(0);
      onRegistrar("voz_a_signos", "conversor-glosas-lse");
    }
    setReproduciendo((actual) => !actual);
  };

  const detener = () => {
    setReproduciendo(false);
    setGlosaActual(-1);
  };

  return (
    <div className="space-y-5" data-focus-block="true">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-100 text-violet-700">
            <IconHands className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">LexiBridge Sign · traducción bidireccional LSE</h3>
            <p className="text-xs text-slate-500">Cámara, simulación gestual, glosas SOV y avatar articulado</p>
          </div>
        </div>
        <span className="lexi-chip bg-violet-50 text-violet-800">LSE · glosas desde MariaDB</span>
      </header>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="lexi-panel rounded-2xl border border-slate-200 p-5" aria-labelledby="sign-camara-title">
          <h4 id="sign-camara-title" className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <IconCamera className="h-4 w-4 text-violet-600" />
            Signos a voz y texto
          </h4>

          <div className="lexi-camera-guide relative aspect-video overflow-hidden rounded-xl bg-slate-950">
            <video
              ref={videoRef}
              muted
              playsInline
              autoPlay
              aria-label="Vista previa de la cámara para la detección de signos"
              className={`h-full w-full object-cover ${estadoCamara === "activa" ? "block" : "hidden"}`}
            />
            {estadoCamara !== "activa" && (
              <div className="absolute inset-0 grid place-items-center p-6 text-center">
                <div>
                  <IconCamera className="mx-auto mb-3 h-10 w-10 text-teal-300" />
                  <p className="text-sm font-bold text-white">Visor de cámara en espera</p>
                  <p className="mt-1 text-xs text-slate-300">Activa la cámara o usa el simulador de gestos.</p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-label="Activar la cámara para detectar signos"
              onClick={iniciarCamara}
              disabled={estadoCamara === "activa"}
              className="lexi-btn-primary px-3 py-2"
            >
              <IconCamera className="h-4 w-4" />
              Activar cámara
            </button>
            <button
              type="button"
              aria-label="Desactivar la cámara"
              onClick={detenerCamara}
              disabled={estadoCamara !== "activa"}
              className="lexi-btn-secondary px-3 py-2"
            >
              <IconStop className="h-4 w-4" />
              Apagar
            </button>
            <button
              type="button"
              aria-label="Activar o desactivar la detección continua simulada de gestos"
              aria-pressed={deteccionContinua}
              onClick={() => setDeteccionContinua((actual) => !actual)}
              className={`lexi-btn px-3 py-2 ${deteccionContinua ? "bg-violet-700 text-white" : "lexi-btn-secondary"}`}
            >
              <IconCheck className="h-4 w-4" />
              Detección continua
            </button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <label htmlFor="gesto-select" className="lexi-label">Gesto detectado (simulador)</label>
              <select
                id="gesto-select"
                value={gestoSeleccionado}
                onChange={(event) => setGestoSeleccionado(Number(event.target.value))}
                className="lexi-input"
              >
                {gestos.length === 0 && <option value={0}>Sin gestos en el diccionario</option>}
                {gestos.map((signo, index) => (
                  <option key={signo.id} value={index}>
                    {signo.glosa_lse} · {signo.palabra_clave}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              aria-label="Locutar en voz alta el gesto detectado seleccionado"
              onClick={locutarGesto}
              className="lexi-btn-secondary px-3 py-2.5"
            >
              <IconVolume className="h-4 w-4" />
              Locutar gesto
            </button>
          </div>
          <p role="status" aria-live="polite" className="mt-3 rounded-lg bg-slate-50 p-3 text-xs font-semibold text-slate-700">
            {mensajeCamara || "Encuadra rostro y manos; el simulador permite practicar sin cámara."}
          </p>
        </section>

        <section className="lexi-panel rounded-2xl border border-violet-200 bg-violet-50/30 p-5" aria-labelledby="sign-avatar-title">
          <h4 id="sign-avatar-title" className="mb-3 flex items-center gap-2 text-sm font-bold text-violet-900">
            <IconHands className="h-4 w-4" />
            Voz y texto a signos · avatar articulado
          </h4>

          <label htmlFor="texto-lse" className="lexi-label">Escribe o dicta una frase para traducirla</label>
          <div className="flex gap-2">
            <textarea
              id="texto-lse"
              value={textoSignos}
              onChange={(event) => setTextoSignos(event.target.value)}
              rows={2}
              maxLength={500}
              className="lexi-input resize-y"
              placeholder="Ejemplo: Los alumnos aprenden redes y seguridad"
            />
            <button
              type="button"
              aria-label="Dictar la frase para traducir a LSE"
              onClick={iniciarDictado}
              className={`lexi-btn shrink-0 px-3 py-2 ${dictado.escuchando ? "bg-red-600 text-white" : "lexi-btn-secondary"}`}
            >
              <IconMic className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button type="button" aria-label="Reproducir o pausar la secuencia de signos" onClick={reproducir} className="lexi-btn-primary px-3 py-2">
              {reproduciendo ? <IconPause className="h-4 w-4" /> : <IconPlay className="h-4 w-4" />}
              {reproduciendo ? "Pausar" : "Reproducir secuencia"}
            </button>
            <button type="button" aria-label="Detener y reiniciar la secuencia de signos" onClick={detener} className="lexi-btn-secondary px-3 py-2">
              <IconStop className="h-4 w-4" />
              Reiniciar
            </button>
            <label htmlFor="sign-speed" className="ml-auto text-xs font-semibold text-violet-900">Velocidad</label>
            <select
              id="sign-speed"
              value={velocidad}
              onChange={(event) => setVelocidad(Number(event.target.value))}
              className="lexi-input w-20 py-1.5"
            >
              <option value={0.8}>0.8x</option>
              <option value={1}>1.0x</option>
              <option value={1.2}>1.2x</option>
            </select>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="overflow-hidden rounded-xl border border-violet-200 bg-white/80">
              <img
                src={
                  glosaVisible?.signo?.url_foto ||
                  (glosaVisible?.signo?.id ? `/api/sign-photo/${glosaVisible.signo.id}` : glosaVisible ? `/api/sign-photo/letra-${glosaVisible.glosa.charAt(0)}` : "/api/sign-photo/letra-A")
                }
                alt={`Seña LSE para ${glosaVisible?.glosa ?? "inicio"}`}
                className="aspect-[4/3] w-full object-contain bg-slate-50"
              />
              <p className="border-t px-3 py-2 text-center text-sm font-black text-violet-900" style={{ borderColor: "var(--border-subtle)" }}>
                {glosaVisible?.glosa ?? "LISTO"}
              </p>
            </div>
            <div className="rounded-xl bg-white/80 p-4" role="region" aria-live="polite" aria-label="Ficha cinemática del signo">
              <p className="text-xs font-bold uppercase tracking-wide text-violet-700">Glosa actual</p>
              <p className="text-xl font-black text-slate-900">{glosaVisible?.glosa ?? "—"}</p>
              <p className="mt-1 text-xs text-slate-500">
                {glosas.length} signos · secuencia SOV sin artículos
              </p>
              <dl className="mt-3 space-y-2 text-xs">
                <Ficha termino="Configuración manual" valor={glosaVisible?.signo?.configuracion_manual ?? "Configuración genérica"} />
                <Ficha termino="Ubicación espacial" valor={glosaVisible?.signo?.ubicacion_espacial ?? "Espacio neutro"} />
                <Ficha termino="Movimiento" valor={glosaVisible?.signo?.movimiento ?? "Movimiento suave"} />
                <Ficha termino="Expresión facial" valor={glosaVisible?.signo?.expresion_facial ?? "Neutra"} />
              </dl>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Secuencia de glosas generada">
            {glosas.map((item, index) => (
              <span
                key={`${item.glosa}-${index}`}
                className={`lexi-chip ${index === glosaActual ? "bg-violet-700 text-white" : "bg-white text-violet-800"}`}
              >
                {item.glosa}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Ficha({ termino, valor }: { termino: string; valor: string }) {
  return (
    <div>
      <dt className="font-bold text-violet-900">{termino}</dt>
      <dd className="text-slate-600">{valor}</dd>
    </div>
  );
}
