"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { IconArrow, IconCheck, IconHands, IconPlus, IconVolume } from "@/components/Icons";
import { useSensorial } from "@/components/SensorialProvider";
import { saveSigno } from "@/lib/api";
import { textToGlosses } from "@/lib/lexi";
import type { Signo } from "@/lib/types";

interface SignPhotoStageProps {
  signos: Signo[];
  centroId: number;
}

const FRASE_DEFAULT = "Hola alumnos, gracias por aprender redes y seguridad";

interface Fotograma {
  glosa: string;
  signo: Signo | null;
  foto: string;
  dactilologico: boolean;
}

export function SignPhotoStage({ signos, centroId }: SignPhotoStageProps) {
  const { activarPulso } = useSensorial();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [frase, setFrase] = useState(FRASE_DEFAULT);
  const [indice, setIndice] = useState(0);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");

  const fotogramas = useMemo<Fotograma[]>(() => {
    return textToGlosses(frase, signos).map(({ glosa, signo }) => {
      const letra = /^letra-([A-Za-z])$/.exec(glosa);
      if (!signo && letra) {
        return { glosa, signo: null, foto: `/api/sign-photo/${glosa}`, dactilologico: true };
      }
      return {
        glosa,
        signo,
        foto: signo?.url_foto || `/api/sign-photo/${signo?.id ?? "letra-A"}`,
        dactilologico: false,
      };
    });
  }, [frase, signos]);

  useEffect(() => {
    setIndice(0);
  }, [fotogramas.length]);

  const actual = fotogramas[indice] ?? null;

  useEffect(() => {
    if (actual?.dactilologico) activarPulso("sign");
  }, [actual?.dactilologico, activarPulso]);

  const mover = (paso: number) => {
    if (fotogramas.length === 0) return;
    setIndice((anterior) => (anterior + paso + fotogramas.length) % fotogramas.length);
    activarPulso("sign");
  };

  useEffect(() => {
    const teclado = (evento: KeyboardEvent) => {
      if (evento.key === "ArrowLeft") {
        evento.preventDefault();
        mover(-1);
      }
      if (evento.key === "ArrowRight") {
        evento.preventDefault();
        mover(1);
      }
    };
    window.addEventListener("keydown", teclado);
    return () => window.removeEventListener("keydown", teclado);
  });

  const hablar = (texto: string) => {
    if (!audioRef.current) return;
    audioRef.current.src = `/api/tts?q=${encodeURIComponent(texto)}`;
    void audioRef.current.play();
    activarPulso("voice");
  };

  const guardarDactilologia = async () => {
    if (!actual?.dactilologico || !actual.signo) return;
    setGuardando(true);
    try {
      await saveSigno({
        centroId,
        palabraClave: actual.signo.palabra_clave,
        glosaLse: actual.signo.glosa_lse,
        categoria: "Dactilología",
        configuracionManual: "Mano dactilológica correspondiente a la letra",
        ubicacionEspacial: "Espacio neutro",
        movimiento: "Sin movimiento",
        expresionFacial: "Neutra",
        urlFoto: actual.foto,
      });
      setMensaje(`Signo «${actual.signo.palabra_clave}» guardado en el diccionario del centro.`);
      activarPulso("success");
    } catch (error) {
      setMensaje(error instanceof Error ? error.message : "No se pudo guardar el signo.");
      activarPulso("error");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-violet-700">Visor fotográfico cinematográfico</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight">LexiBridge Sign · glosa a glosa</h1>
          <p className="mt-2 max-w-2xl text-sm opacity-75">
            Fotogramas reales por signo, dactilología automática y audio sincronizado. Usa ← → para recorrer la frase.
          </p>
        </div>
        <span className="lexi-chip bg-violet-100 text-violet-900"><IconHands className="h-4 w-4" /> LSE · {signos.length} signos</span>
      </header>

      <section className="lexi-card p-5 lg:p-6" data-focus-block="true" data-focus-target="true">
        <label htmlFor="frase-signos" className="lexi-label">Frase a traducir</label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="frase-signos"
            value={frase}
            maxLength={300}
            onChange={(evento) => setFrase(evento.target.value)}
            className="lexi-input"
          />
          <button
            type="button"
            aria-label="Escuchar la frase en español"
            onClick={() => hablar(frase)}
            className="lexi-btn-secondary shrink-0 px-4"
          >
            <IconVolume className="h-5 w-5" /> Escuchar
          </button>
        </div>

        {actual && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="lexi-sign-active relative overflow-hidden rounded-3xl bg-slate-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={actual.foto}
                  alt={`Fotograma de la seña ${actual.glosa}`}
                  className="aspect-video w-full object-cover"
                />
                <div className="absolute bottom-4 left-4 rounded-2xl bg-black/65 px-4 py-2 text-white backdrop-blur-sm">
                  <p className="text-2xl font-black">{actual.glosa}</p>
                  <p className="text-xs opacity-80">{actual.signo?.palabra_clave ?? "Dactilología letra a letra"}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <button type="button" aria-label="Signo anterior" onClick={() => mover(-1)} className="lexi-btn-secondary px-3">
                  <IconArrow className="h-4 w-4 rotate-180" />
                </button>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={indice + 1} aria-valuemin={1} aria-valuemax={fotogramas.length} aria-label="Progreso de la frase en signos">
                  <div className="h-full rounded-full bg-violet-700 transition-all" style={{ width: `${((indice + 1) / Math.max(1, fotogramas.length)) * 100}%` }} />
                </div>
                <span className="text-xs font-bold tabular-nums">{indice + 1}/{fotogramas.length}</span>
                <button type="button" aria-label="Signo siguiente" onClick={() => mover(1)} className="lexi-btn-secondary px-3">
                  <IconArrow className="h-4 w-4" />
                </button>
              </div>
            </div>

            <aside className="lg:col-span-4">
              <h2 className="text-lg font-black">Parámetros LSE</h2>
              <div className="mt-3 grid gap-2">
                {[
                  ["Configuración manual", actual.signo?.configuracion_manual ?? "Mano dactilológica"],
                  ["Ubicación espacial", actual.signo?.ubicacion_espacial ?? "Espacio neutro"],
                  ["Movimiento", actual.signo?.movimiento ?? "Sin movimiento"],
                  ["Expresión facial", actual.signo?.expresion_facial ?? "Neutra"],
                ].map(([titulo, valor], posicion) => {
                  const colores = ["#c2410c", "#1d4ed8", "#15803d", "#7c3aed"];
                  return (
                    <div key={titulo} className="rounded-2xl border-l-8 p-3" style={{ borderColor: colores[posicion], background: "var(--bg-surface-alt)" }}>
                      <p className="text-xs font-black" style={{ color: colores[posicion] }}>{titulo}</p>
                      <p className="text-sm">{valor}</p>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 grid gap-2">
                <button type="button" aria-label={`Escuchar ${actual.glosa} en español`} onClick={() => hablar(actual.signo?.palabra_clave ?? actual.glosa)} className="lexi-btn-secondary text-xs">
                  <IconVolume className="h-4 w-4" /> Pronunciar seña
                </button>
                {actual.dactilologico && actual.signo && (
                  <button type="button" aria-label={`Guardar signo ${actual.glosa} en el diccionario`} onClick={() => void guardarDactilologia()} disabled={guardando} className="lexi-btn-primary text-xs">
                    <IconPlus className="h-4 w-4" /> {guardando ? "Guardando…" : "Guardar en MariaDB"}
                  </button>
                )}
              </div>
              <p role="status" aria-live="polite" className="mt-3 text-xs font-semibold opacity-80">{mensaje}</p>
            </aside>
          </div>
        )}

        <div className="mt-6" aria-label="Tira de película de signos">
          <p className="lexi-label">Tira de película · pulsa cualquier fotograma</p>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {fotogramas.map((fotograma, posicion) => (
              <button
                key={`${fotograma.glosa}-${posicion}`}
                type="button"
                aria-label={`Ir al signo ${posicion + 1}: ${fotograma.glosa}`}
                aria-current={posicion === indice ? "true" : undefined}
                onClick={() => {
                  setIndice(posicion);
                  activarPulso("sign");
                }}
                className={`shrink-0 overflow-hidden rounded-2xl border-2 ${posicion === indice ? "border-violet-700 ring-4 ring-violet-300" : "border-transparent"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={fotograma.foto} alt={`Miniatura del signo ${fotograma.glosa}`} className="h-20 w-28 object-cover" />
                <span className="block max-w-[7rem] truncate px-1 py-1 text-[10px] font-bold">{fotograma.glosa}</span>
              </button>
            ))}
          </div>
          {fotogramas.some((item) => item.dactilologico) && (
            <p className="mt-2 flex items-center gap-2 text-xs text-violet-800">
              <IconCheck className="h-4 w-4" /> Las palabras ausentes se descomponen en dactilología y pueden guardarse en MariaDB.
            </p>
          )}
        </div>
      </section>
      <audio ref={audioRef} aria-label="Pronunciación de la seña en español" preload="none" />
    </div>
  );
}
