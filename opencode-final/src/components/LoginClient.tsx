"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { IconArrow, IconCheck, IconEye, IconUsers, IconVolume } from "@/components/Icons";
import { useSensorial } from "@/components/SensorialProvider";
import { escribirCodigoLogin, limpiarDemoLogin, seleccionarCentroLogin, type SeleccionLoginState } from "@/lib/login-demo";
import type { Centro } from "@/lib/types";

interface LoginClientProps {
  centros: Centro[];
  modoDemo?: boolean;
}

const PASOS = ["Centro", "Código", "Entrar"];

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
    <main className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {modoDemo && (
        <div role="status" aria-live="polite" className="mb-6 rounded-3xl border border-amber-300 bg-amber-50 p-4 text-sm font-bold text-amber-900">
          Modo demostración: no se pudo conectar con MariaDB. Se muestran los 4 centros semilla para explorar la interfaz, pero el acceso real requiere corregir las variables DB_* y la red desde Vercel.
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-12 xl:items-start">
        <section className="xl:col-span-7" aria-labelledby="login-hero-title">
          <div className="lexi-hero">
            <div className="flex flex-wrap items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/lexibridge-logo.png" alt="Logotipo de LexiBridge" className="h-16 w-16 rounded-2xl object-cover ring-2 ring-white/20" />
              <div>
                <p className="text-xs font-black uppercase tracking-[0.24em] text-amber-200">Acceso institucional B2B</p>
                <p className="text-sm font-semibold text-white/75">Tu aula sensorial te espera</p>
              </div>
            </div>

            <h1 id="login-hero-title" className="mt-8 max-w-4xl text-4xl font-black leading-[0.98] tracking-tight sm:text-6xl">
              Entra al aula.
              <span className="block text-teal-100">Cada perfil cuenta.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/85">
              Elige tu centro, valida el código institucional y accede a un entorno que se adapta a visión, audición, lectura y Lengua de Signos.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {[
                ["01", "Elige centro"],
                ["02", "Valida código"],
                ["03", "Adapta el aula"],
              ].map(([n, t]) => (
                <div key={n} className="rounded-2xl bg-white/10 px-4 py-4 ring-1 ring-white/15">
                  <p className="text-2xl font-black text-amber-200">{n}</p>
                  <p className="text-xs font-bold uppercase tracking-wider text-white/80">{t}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 rounded-[2rem] border p-5 sm:p-6" style={{ borderColor: "var(--border-subtle)", background: "color-mix(in srgb, var(--bg-surface) 92%, white)" }}>
            <div className="mb-5 flex items-end justify-between gap-3">
              <div>
                <p className="lexi-kicker">Instituciones</p>
                <h2 className="mt-2 text-2xl font-black">Elige tu centro</h2>
              </div>
              <p className="text-xs font-semibold opacity-65">{centros.length} disponibles</p>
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

        <section className="xl:col-span-5 xl:sticky xl:top-28" aria-labelledby="login-card-title">
          <div className="lexi-glass rounded-[2rem] p-6 lg:p-8" data-focus-block="true" data-focus-target="true">
            <div className="mb-6 flex flex-wrap gap-2" aria-label="Progreso del acceso">
              {PASOS.map((paso, indice) => (
                <span key={paso} className={`lexi-step ${indice === 0 ? "lexi-step-active" : ""}`}>
                  <span aria-hidden="true">{indice + 1}</span>
                  <span>{paso}</span>
                </span>
              ))}
            </div>

            <p className="lexi-kicker">Acceso seguro</p>
            <h2 id="login-card-title" className="mt-2 text-3xl font-black tracking-tight">Valida tu institución</h2>
            <p className="mt-2 text-sm opacity-70">El código se comprueba en servidor contra MariaDB.</p>

            <button type="button" aria-label="Escuchar las instrucciones de acceso en voz alta" onClick={escucharInstrucciones} className="lexi-btn-secondary mt-5 w-full text-xs">
              <IconVolume className="h-4 w-4" />
              Escuchar instrucciones
            </button>
            <audio ref={audioRef} aria-label="Instrucciones de acceso en audio" preload="none" />

            <form onSubmit={(evento) => void entrar(evento)} className="mt-6 space-y-5">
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
                      className="text-xs font-black underline underline-offset-2"
                      style={{ color: "#0f766e" }}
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