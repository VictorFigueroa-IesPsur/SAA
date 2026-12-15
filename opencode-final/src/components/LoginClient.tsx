"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { IconArrow, IconCheck, IconEye, IconUsers, IconVolume } from "@/components/Icons";
import { useSensorial } from "@/components/SensorialProvider";
import type { Centro } from "@/lib/types";

interface LoginClientProps {
  centros: Centro[];
  modoDemo?: boolean;
}

interface UsuarioLogin {
  id: number;
  nombre: string;
  rol: "admin_centro" | "docente" | "estudiante";
}

const PASOS = ["Centro", "Usuario", "Entrar"];

export function LoginClient({ centros, modoDemo = false }: LoginClientProps) {
  const router = useRouter();
  const sensorial = useSensorial();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const tarjetas = useRef<Array<HTMLDivElement | null>>([]);
  const [centroId, setCentroId] = useState(centros[0]?.id ?? 0);
  const [usuarios, setUsuarios] = useState<UsuarioLogin[]>([]);
  const [usuarioId, setUsuarioId] = useState(0);
  const [pin, setPin] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [cargandoUsuarios, setCargandoUsuarios] = useState(false);

  const centro = centros.find((item) => item.id === centroId) ?? centros[0] ?? null;

  useEffect(() => {
    if (!centroId) return;
    let activo = true;
    setCargandoUsuarios(true);
    setError("");
    fetch(`/api/auth/users?centroId=${centroId}`)
      .then(async (r) => {
        const data = await r.json().catch(() => ({}));
        if (!activo) return;
        const lista = (data?.data?.usuarios ?? []) as UsuarioLogin[];
        setUsuarios(lista);
        setUsuarioId((actual) => (lista.some((u) => u.id === actual) ? actual : lista[0]?.id ?? 0));
      })
      .catch(() => {
        if (!activo) return;
        setUsuarios([]);
        setUsuarioId(0);
      })
      .finally(() => {
        if (activo) setCargandoUsuarios(false);
      });
    return () => {
      activo = false;
    };
  }, [centroId]);

  const seleccionarCentro = (seleccionado: Centro) => {
    setCentroId(seleccionado.id);
    setPin("");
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
      "Paso uno, elige tu institución. Paso dos, selecciona tu usuario. Paso tres, escribe tu PIN de 4 dígitos y pulsa entrar al aula.",
    )}`;
    void audioRef.current.play();
    sensorial.activarPulso("voice");
  };

  const entrar = async (evento: React.FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    setError("");
    if (!centro || !usuarioId) {
      setError("Selecciona centro y usuario.");
      sensorial.activarPulso("error");
      return;
    }
    if (!/^\d{4,8}$/.test(pin)) {
      setError("Introduce un PIN de 4 a 8 dígitos.");
      sensorial.activarPulso("error");
      return;
    }
    setCargando(true);
    try {
      const respuesta = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ centroId: centro.id, usuarioId, pin, codigoAcceso: centro.codigo_acceso }),
      });
      const datos = (await respuesta.json().catch(() => ({}))) as { ok?: boolean; error?: string; data?: { usuario?: { nombre?: string; rol?: string } } };
      if (!respuesta.ok || datos.ok === false) {
        setError(datos.error ?? "No se pudo iniciar sesión");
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
    <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
      {modoDemo && (
        <div role="status" aria-live="polite" className="mb-6 rounded-3xl border border-amber-300 bg-amber-50 p-4 text-sm font-bold text-amber-900">
          Modo demostración: si no hay conexión con MariaDB se muestran centros de ejemplo. En demo el PIN inicial es <span className="font-black">1234</span>.
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-12 xl:items-start">
        <section className="min-w-0 xl:col-span-7" aria-labelledby="login-hero-title">
          <div className="lexi-hero">
            <div className="flex flex-wrap items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/lexibridge-logo.png" alt="Logotipo de LexiBridge" className="h-16 w-16 rounded-2xl object-cover ring-2 ring-white/20" />
              <div className="min-w-0">
                <p className="text-xs font-black uppercase tracking-[0.24em] text-amber-200">Acceso institucional B2B</p>
                <p className="text-sm font-semibold text-white/75">Tu aula sensorial te espera</p>
              </div>
            </div>

            <h1 id="login-hero-title" className="mt-8 max-w-4xl text-4xl font-black leading-[0.98] tracking-tight sm:text-6xl">
              Entra al aula.
              <span className="block text-teal-100">Cada perfil cuenta.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/85">
              Elige tu centro, selecciona tu usuario y entra con PIN. El rol se valida en servidor para proteger el contenido.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {[
                ["01", "Elige centro"],
                ["02", "Elige usuario"],
                ["03", "Entra con PIN"],
              ].map(([n, t]) => (
                <div key={n} className="rounded-2xl bg-white/10 px-4 py-4 ring-1 ring-white/15">
                  <p className="text-2xl font-black text-amber-200">{n}</p>
                  <p className="text-xs font-bold uppercase tracking-wider text-white/80">{t}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 rounded-[2rem] border p-5 sm:p-6" style={{ borderColor: "var(--border-subtle)", background: "color-mix(in srgb, var(--bg-surface) 92%, white)" }}>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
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
                if (evento.key === "ArrowRight" || evento.key === "ArrowDown") { evento.preventDefault(); moverCentro(1, indice); }
                if (evento.key === "ArrowLeft" || evento.key === "ArrowUp") { evento.preventDefault(); moverCentro(-1, indice); }
              }}
            >
              {centros.map((item, indice) => {
                const seleccionado = item.id === centroId;
                return (
                  <div
                    key={item.id}
                    ref={(nodo) => { tarjetas.current[indice] = nodo; }}
                    role="radio"
                    aria-checked={seleccionado}
                    aria-label={`Seleccionar ${item.nombre}, ${item.ciudad}`}
                    tabIndex={seleccionado ? 0 : -1}
                    onClick={() => seleccionarCentro(item)}
                    onKeyDown={(evento) => {
                      if (evento.key === "Enter" || evento.key === " ") { evento.preventDefault(); seleccionarCentro(item); }
                    }}
                    className={`lexi-center-card ${seleccionado ? "lexi-center-card-selected" : ""}`}
                  >
                    <span className="lexi-center-badge">
                      {seleccionado ? <IconCheck className="h-5 w-5" /> : String(indice + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-black">{item.nombre}</span>
                      <span className="block truncate text-xs opacity-70">{item.tipo_centro.replaceAll("_", " ")} · {item.ciudad}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="min-w-0 xl:col-span-5 xl:sticky xl:top-28" aria-labelledby="login-card-title">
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
            <h2 id="login-card-title" className="mt-2 text-3xl font-black tracking-tight">Entra con tu usuario</h2>
            <p className="mt-2 text-sm opacity-70">El PIN se valida en servidor. Rol y centro quedan protegidos en la sesión.</p>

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
                    {centros.map((item) => (<option key={item.id} value={item.id}>{item.nombre}</option>))}
                  </select>
                </div>
                {centro && (
                  <p className="mt-2 flex items-center gap-2 text-xs font-semibold opacity-75">
                    <IconUsers className="h-4 w-4" /> <span className="min-w-0 truncate">Seleccionada: {centro.nombre}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="login-usuario" className="lexi-label">Usuario</label>
                <div className="lexi-select-wrap">
                  <select id="login-usuario" value={usuarioId} onChange={(e) => setUsuarioId(Number(e.target.value))} className="lexi-select" disabled={cargandoUsuarios || usuarios.length === 0}>
                    <option value={0}>{cargandoUsuarios ? "Cargando usuarios..." : "Selecciona tu usuario"}</option>
                    {usuarios.map((u) => (
                      <option key={u.id} value={u.id}>{u.nombre} · {u.rol === "admin_centro" ? "admin" : u.rol}</option>
                    ))}
                  </select>
                </div>
                <p className="mt-2 text-xs opacity-70">Demo: PIN inicial <strong>1234</strong> (cámbialo en producción tras migración).</p>
              </div>

              <div>
                <label htmlFor="login-pin" className="lexi-label">PIN de acceso</label>
                <div className="flex gap-2">
                  <input
                    id="login-pin"
                    type={visible ? "text" : "password"}
                    inputMode="numeric"
                    autoComplete="current-password"
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 8))}
                    className="lexi-input"
                    placeholder="1234"
                    maxLength={8}
                  />
                  <button type="button" aria-label={visible ? "Ocultar PIN" : "Mostrar PIN"} onClick={() => setVisible((v) => !v)} className="lexi-btn-secondary px-4">
                    <IconEye className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}

              <button type="submit" disabled={cargando || !centro || !usuarioId} className="lexi-btn-primary w-full justify-center px-6 py-4 text-base">
                {cargando ? "Entrando..." : "Entrar al aula"}
                <IconArrow className="h-5 w-5" />
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
