"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { IconArrow, IconBridge, IconCheck, IconEye, IconUsers, IconVolume } from "@/components/Icons";
import { useSensorial } from "@/components/SensorialProvider";
import { escribirCodigoLogin, limpiarDemoLogin, seleccionarCentroLogin, type SeleccionLoginState } from "@/lib/login-demo";
import type { Centro } from "@/lib/types";

interface LoginClientProps {
  centros: Centro[];
  modoDemo?: boolean;
}

const PASOS = ["Elegir centro", "Código de acceso", "Entrar al aula"];

export function LoginClient({ centros, modoDemo = false }: LoginClientProps) {
  const router = useRouter();
  const sensorial = useSensorial();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const tarjetas = useRef<Array<HTMLDivElement | null>>([]);
  const [seleccion, setSeleccion] = useState<SeleccionLoginState>({
    centroId: centros[0]?.id ?? 0,
    codigo: "",
    demoPara: null,
  });
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const { centroId, codigo, demoPara } = seleccion;
  const centro = centros.find((item) => item.id === centroId) ?? centros[0] ?? null;

  const seleccionarCentro = (seleccionado: Centro, rellenarDemo = false) => {
    setSeleccion((actual) => seleccionarCentroLogin(actual, seleccionado, rellenarDemo));
    setError("");
    sensorial.activarPulso("voice");
  };

  const moverCentro = (direccion: number, indice: number) => {
    if (centros.length === 0) return;
    const siguiente = (indice + direccion + centros.length) % centros.length;
    seleccionarCentro(centros[siguiente]);
    tarjetas.current[siguiente]?.focus();
  };

  const escucharInstrucciones = () => {
    if (!audioRef.current) return;
    audioRef.current.src = `/api/tts?q=${encodeURIComponent(
      "Paso uno, elige tu institución. Paso dos, escribe el código de acceso institucional. Paso tres, pulsa entrar al aula.",
    )}`;
    void audioRef.current.play();
    sensorial.activarPulso("voice");
  };

  const entrar = async (evento: React.FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    setError("");
    if (!centro) {
      setError("Selecciona una institución educativa.");
      sensorial.activarPulso("error");
      return;
    }
    setCargando(true);
    try {
      const respuesta = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ centroId: centro.id, codigoAcceso: codigo }),
      });
      const datos: unknown = await respuesta.json();
      const typed = datos as { ok?: boolean; error?: string };
      if (!respuesta.ok || typed.ok === false) {
        setError(typed.error ?? "No se pudo iniciar sesión");
        sensorial.activarPulso("error");
        return;
      }
      sensorial.activarPulso("success");
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("No se pudo conectar con el servidor");
      sensorial.activarPulso("error");
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="relative mx-auto max-w-[1500px] px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      {modoDemo && (
        <div role="status" aria-live="polite" className="mb-8 rounded-3xl border border-amber-300 bg-amber-50 p-4 text-sm font-bold text-amber-900">
          Modo demostración: MariaDB no responde en este despliegue. Se muestran los 4 centros semilla; el código se validará en servidor al iniciar sesión.
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <section className="space-y-8 lg:col-span-7" aria-labelledby="login-hero-title">
          <div className="lexi-hero">
            <span className="lexi-chip bg-white/15 text-white ring-1 ring-white/25">Acceso institucional B2B</span>
            <h1 id="login-hero-title" className="mt-6 max-w-3xl text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Un puente entre todas las <span className="text-amber-300">formas de aprender</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
              Elige tu centro, escribe su código y entra en un aula que se adapta a la visión, la audición, la lectura y la Lengua de Signos.
            </p>
            <div className="mt-9 grid gap-3 sm:grid-cols-3">
              {[
                ["4", "centros conectados"],
                ["4", "modos sensoriales"],
                ["0 €", "APIs de pago"],
              ].map(([valor, texto]) => (
                <div key={texto} className="rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/15">
                  <p className="text-2xl font-black">{valor}</p>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-white/75">{texto}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="lexi-number">01</span>
              <div>
                <h2 className="text-xl font-black sm:text-2xl">Elige tu institución</h2>
                <p className="text-sm opacity-75">Pulsa una tarjeta o usa el selector accesible del formulario.</p>
              </div>
            </div>

            <div
              role="radiogroup"
              aria-label="Selecciona tu institución educativa"
              className="grid gap-3 sm:grid-cols-2"
              onKeyDown={(evento) => {
                const indice = centros.findIndex((item) => item.id === centroId);
                if (evento.key === "ArrowRight" || evento.key === "ArrowDown") {
                  evento.preventDefault();
                  moverCentro(1, indice);
                }
                if (evento.key === "ArrowLeft" || evento.key === "ArrowUp") {
                  evento.preventDefault();
                  moverCentro(-1, indice);
                }
              }}
            >
              {centros.map((item, indice) => {
                const seleccionado = item.id === centroId;
                return (
                  <div
                    key={item.id}
                    ref={(nodo) => {
                      tarjetas.current[indice] = nodo;
                    }}
                    role="radio"
                    aria-checked={seleccionado}
                    aria-label={`Seleccionar ${item.nombre}, ${item.ciudad}`}
                    tabIndex={seleccionado ? 0 : -1}
                    onClick={() => seleccionarCentro(item)}
                    onKeyDown={(evento) => {
                      if (evento.key === "Enter" || evento.key === " ") {
                        evento.preventDefault();
                        seleccionarCentro(item);
                      }
                    }}
                    className={`lexi-center-card ${seleccionado ? "lexi-center-card-selected" : ""}`}
                  >
                    <span className="lexi-center-badge">
                      {seleccionado ? <IconCheck className="h-5 w-5" /> : String(indice + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-black">{item.nombre}</span>
                      <span className="block truncate text-xs opacity-70">
                        {item.tipo_centro.replaceAll("_", " ")} · {item.ciudad}
                      </span>
                    </span>
                    <button
                      type="button"
                      aria-label={`Rellenar código de demostración de ${item.nombre}`}
                      onClick={(evento) => {
                        evento.stopPropagation();
                        seleccionarCentro(item, true);
                      }}
                      className="lexi-btn-secondary shrink-0 px-3 text-[11px]"
                    >
                      Demo
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="lg:col-span-5" aria-labelledby="login-card-title">
          <div className="lexi-glass rounded-[2rem] p-6 lg:p-8" data-focus-block="true" data-focus-target="true">
            <div className="mb-6 flex flex-wrap gap-2" aria-label="Progreso del acceso">
              {PASOS.map((paso, indice) => (
                <span key={paso} className={`lexi-step ${indice === 0 ? "lexi-step-active" : ""}`}>
                  <span aria-hidden="true">{indice + 1}</span>
                  <span className="hidden sm:inline">{paso}</span>
                </span>
              ))}
            </div>

            <div className="mb-6 flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-indigo-900 text-white">
                <IconBridge className="h-6 w-6" />
              </span>
              <div>
                <p className="lexi-kicker">Paso único</p>
                <h2 id="login-card-title" className="text-2xl font-black">Entrar al aula</h2>
              </div>
            </div>

            <button type="button" aria-label="Escuchar las instrucciones de acceso en voz alta" onClick={escucharInstrucciones} className="lexi-btn-secondary mb-6 w-full text-xs">
              <IconVolume className="h-4 w-4" />
              Escuchar instrucciones
            </button>
            <audio ref={audioRef} aria-label="Instrucciones de acceso en audio" preload="none" />

            <form onSubmit={(evento) => void entrar(evento)} className="space-y-5">
              <div>
                <label htmlFor="login-centro" className="lexi-label">Institución educativa</label>
                <div className="lexi-select-wrap">
                  <select
                    id="login-centro"
                    value={centroId}
                    onChange={(evento) => {
                      const elegido = centros.find((item) => item.id === Number(evento.target.value));
                      if (elegido) seleccionarCentro(elegido);
                    }}
                    className="lexi-select"
                  >
                    <option value={0} disabled>Selecciona tu institución</option>
                    {centros.map((item) => (
                      <option key={item.id} value={item.id}>{item.nombre}</option>
                    ))}
                  </select>
                </div>
                {centro && (
                  <p className="mt-2 flex items-center gap-2 text-xs font-semibold opacity-75">
                    <IconUsers className="h-4 w-4" /> Seleccionada: {centro.nombre}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="login-codigo" className="lexi-label">Código de Acceso Institucional</label>
                <div className="flex gap-2">
                  <input
                    id="login-codigo"
                    type={visible ? "text" : "password"}
                    value={codigo}
                    onChange={(evento) => {
                      setSeleccion((actual) => escribirCodigoLogin(actual, evento.target.value.toLocaleUpperCase("es")));
                      setError("");
                    }}
                    maxLength={40}
                    autoComplete="off"
                    className="lexi-input text-base uppercase tracking-wider"
                    placeholder="Ej. CIUDAD2026"
                  />
                  <button
                    type="button"
                    aria-label="Mostrar u ocultar código de acceso"
                    aria-pressed={visible}
                    onClick={() => setVisible((actual) => !actual)}
                    className="lexi-btn-secondary px-3"
                  >
                    <IconEye className="h-5 w-5" />
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <p role="status" aria-live="polite" className="text-xs font-semibold opacity-75">
                    {demoPara === centroId && codigo
                      ? `Código demo fijado para ${centro?.nombre ?? "esta institución"}.`
                      : codigo
                        ? "Código escrito manualmente."
                        : "Escribe el código o pulsa Demo en una tarjeta."}
                  </p>
                  {demoPara === centroId && codigo && (
                    <button
                      type="button"
                      aria-label="Borrar el código de demostración y escribir otro"
                      onClick={() => {
                        setSeleccion((actual) => limpiarDemoLogin(actual));
                        setError("");
                      }}
                      className="text-xs font-black text-orange-800 underline underline-offset-2"
                    >
                      Borrar demo
                    </button>
                  )}
                </div>
              </div>

              {error && (
                <p role="alert" className="rounded-2xl border border-amber-500 bg-amber-50 p-3 text-sm font-bold text-amber-900">
                  {error}
                </p>
              )}

              <button type="submit" disabled={cargando} className="lexi-btn-primary w-full py-4 text-base">
                {cargando ? "Validando…" : "Entrar al aula"}
                {!cargando && <IconArrow className="h-5 w-5" />}
              </button>
            </form>

            <p className="mt-6 text-center text-xs font-semibold opacity-70">
              ¿No tienes código? Pulsa <strong>Demo</strong> en cualquier tarjeta de institución.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
