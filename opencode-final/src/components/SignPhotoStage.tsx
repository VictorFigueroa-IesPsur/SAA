"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { IconArrow, IconBook, IconBrain, IconCheck, IconHands, IconPlus, IconVolume } from "@/components/Icons";
import { useSensorial } from "@/components/SensorialProvider";
import { SectionTabs, type SeccionTab } from "@/components/SectionTabs";
import { saveSigno } from "@/lib/api";
import { textToGlosses } from "@/lib/lexi";
import type { Signo } from "@/lib/types";

interface SignPhotoStageProps {
  signos: Signo[];
  centroId: number;
}

const FRASE_DEFAULT = "Hola alumnos, gracias por aprender redes y seguridad";
const PARAMETROS = [
  { titulo: "Configuración manual", color: "#c2410c" },
  { titulo: "Ubicación espacial", color: "#1d4ed8" },
  { titulo: "Movimiento", color: "#15803d" },
  { titulo: "Expresión facial", color: "#7c3aed" },
];

interface Fotograma {
  glosa: string;
  signo: Signo | null;
  foto: string;
  dactilologico: boolean;
}

export function SignPhotoStage({ signos, centroId }: SignPhotoStageProps) {
  const sensorial = useSensorial();
  const { activarPulso } = sensorial;
  const router = useRouter();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (sensorial.rolActivo === "estudiante") {
      router.replace("/estudio");
    }
  }, [router, sensorial.rolActivo]);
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

  const escenario = (
    <div>
      <label htmlFor="frase-signos" className="lexi-label">Frase a traducir</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input id="frase-signos" value={frase} maxLength={300} onChange={(evento) => setFrase(evento.target.value)} className="lexi-input" />
        <button type="button" aria-label="Escuchar la frase en español" onClick={() => hablar(frase)} className="lexi-btn-secondary shrink-0 px-4">
          <IconVolume className="h-5 w-5" /> Escuchar
        </button>
      </div>

      {actual && (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="relative overflow-hidden rounded-3xl bg-slate-900 shadow-lift">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={actual.foto} alt={`Fotograma de la seña ${actual.glosa}`} className="aspect-video w-full object-cover" />
              <div className="absolute bottom-5 left-5 rounded-2xl bg-black/70 px-5 py-3 text-white backdrop-blur-sm">
                <p className="text-3xl font-black">{actual.glosa}</p>
                <p className="text-xs opacity-80">{actual.signo?.palabra_clave ?? "Dactilología letra a letra"}</p>
              </div>
            </div>
            <div className="mt-5 flex items-center gap-3">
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
            <h2 className="text-xl font-black">Parámetros LSE</h2>
            <div className="mt-4 grid gap-3">
              {PARAMETROS.map((parametro, posicion) => {
                const valores = [
                  actual.signo?.configuracion_manual ?? "Mano dactilológica",
                  actual.signo?.ubicacion_espacial ?? "Espacio neutro",
                  actual.signo?.movimiento ?? "Sin movimiento",
                  actual.signo?.expresion_facial ?? "Neutra",
                ];
                return (
                  <div key={parametro.titulo} className="rounded-2xl border-l-8 p-4" style={{ borderColor: parametro.color, background: "var(--bg-surface-alt)" }}>
                    <p className="text-xs font-black" style={{ color: parametro.color }}>{parametro.titulo}</p>
                    <p className="mt-1 text-sm">{valores[posicion]}</p>
                  </div>
                );
              })}
            </div>
            <div className="mt-5 grid gap-2">
              <button type="button" aria-label={`Escuchar ${actual.glosa} en español`} onClick={() => hablar(actual.signo?.palabra_clave ?? actual.glosa)} className="lexi-btn-secondary text-xs">
                <IconVolume className="h-4 w-4" /> Pronunciar seña
              </button>
              <a
                href={actual.signo?.url_video || `https://www.spreadthesign.com/es.es/search/?q=${encodeURIComponent(actual.signo?.palabra_clave ?? actual.glosa)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Ver video representativo de la seña ${actual.glosa}`}
                className="lexi-btn-secondary text-xs"
              >
                <IconHands className="h-4 w-4" /> Ver video de la seña
              </a>
              {actual.dactilologico && actual.signo && (
                <button type="button" aria-label={`Guardar signo ${actual.glosa} en el diccionario`} onClick={() => void guardarDactilologia()} disabled={guardando} className="lexi-btn-primary text-xs">
                  <IconPlus className="h-4 w-4" /> {guardando ? "Guardando…" : "Guardar en MariaDB"}
                </button>
              )}
            </div>
            {actual.signo?.url_video && /\.(mp4|webm|ogg)(\?|$)/i.test(actual.signo.url_video) && (
              <div className="mt-4 overflow-hidden rounded-2xl border" style={{ borderColor: "var(--border-subtle)" }}>
                <video
                  src={actual.signo.url_video}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full"
                  aria-label={`Video representativo de la seña ${actual.glosa}`}
                />
              </div>
            )}
            <p role="status" aria-live="polite" className="mt-4 text-xs font-semibold opacity-80">{mensaje}</p>
          </aside>
        </div>
      )}

      <div className="mt-8">
        <p className="lexi-label">Tira de película · pulsa cualquier fotograma</p>
        <div className="flex gap-3 overflow-x-auto pb-3">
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
          <p className="mt-3 flex items-center gap-2 text-xs text-violet-800">
            <IconCheck className="h-4 w-4" /> Las palabras ausentes se descomponen en dactilología y pueden guardarse en MariaDB.
          </p>
        )}
      </div>
    </div>
  );

  const tabs: SeccionTab[] = [
    { id: "escenario", etiqueta: "Escenario fotográfico", descripcion: "Glosas, progreso y tira de película", icono: IconHands, modulo: "signos", contenido: escenario },
    {
      id: "diccionario",
      etiqueta: "Diccionario del centro",
      descripcion: `${signos.length} signos disponibles`,
      icono: IconBook,
      contenido: (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {signos.map((signo) => (
            <li key={signo.id} className="rounded-3xl border p-4" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface-alt)" }}>
              <p className="text-sm font-black text-violet-900">{signo.glosa_lse}</p>
              <p className="mt-1 text-xs opacity-75">{signo.palabra_clave} · {signo.categoria}</p>
              <p className="mt-2 text-[11px] opacity-65">{signo.configuracion_manual}</p>
            </li>
          ))}
        </ul>
      ),
    },
    {
      id: "guia",
      etiqueta: "Guía de los 4 parámetros",
      descripcion: "Cómo se forma cada seña LSE",
      icono: IconBrain,
      contenido: (
        <div className="grid gap-4 md:grid-cols-2">
          {PARAMETROS.map((parametro, indice) => (
            <article key={parametro.titulo} className="rounded-3xl border-l-8 p-5" style={{ borderColor: parametro.color, background: "var(--bg-surface-alt)" }}>
              <span className="lexi-number block">{indice + 1}</span>
              <h2 className="mt-3 text-lg font-black" style={{ color: parametro.color }}>{parametro.titulo}</h2>
              <p className="mt-2 text-sm opacity-75">
                {[
                  "Forma y posición de la mano antes de iniciar el movimiento.",
                  "Zona del cuerpo o del espacio donde ocurre la seña.",
                  "Trayecto, dirección y ritmo de la mano.",
                  "Expresión facial que aporta significado gramatical.",
                ][indice]}
              </p>
            </article>
          ))}
        </div>
      ),
    },
  ];

  if (sensorial.rolActivo === "estudiante") {
    return (
      <div className="mx-auto w-full max-w-none px-2 py-4 sm:px-3 lg:px-4 lg:py-6">
        <p role="status" className="lexi-card p-6 text-sm font-bold">LexiBridge Sign está disponible solo para el profesorado en esta versión.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-none px-2 py-4 sm:px-3 lg:px-4 lg:py-6">
      <header className="lexi-page-header flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="lexi-kicker">Visor fotográfico LSE</p>
          <h1 className="mt-3 max-w-4xl text-3xl font-black tracking-tight sm:text-5xl">Glosa a glosa, con manos reales.</h1>
          <p className="mt-4 max-w-2xl text-sm opacity-75 sm:text-base">Fotogramas reales por signo, dactilología automática y audio sincronizado. Usa ← → para recorrer la frase.</p>
        </div>
        <span className="lexi-chip bg-violet-100 text-violet-900"><IconHands className="h-4 w-4" /> LSE · {signos.length} signos</span>
      </header>
      <SectionTabs tabs={tabs} ariaLabel="Secciones del visor LSE" idBase="signos" />
      <audio ref={audioRef} aria-label="Pronunciación de la seña en español" preload="none" />
    </div>
  );
}
