"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { IconBridge, IconEye, IconVolume } from "@/components/Icons";
import { useSensorial } from "@/components/SensorialProvider";
import type { Centro } from "@/lib/types";

interface LoginClientProps {
  centros: Centro[];
}

export function LoginClient({ centros }: LoginClientProps) {
  const router = useRouter();
  const sensorial = useSensorial();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [centroId, setCentroId] = useState(centros[0]?.id ?? 0);
  const [codigo, setCodigo] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const escucharInstrucciones = () => {
    if (audioRef.current) {
      audioRef.current.src = `/api/tts?q=${encodeURIComponent("Selecciona tu institución y escribe el código de acceso institucional. Después pulsa entrar al aula.")}`;
      void audioRef.current.play();
      sensorial.activarPulso("voice");
    }
  };

  const entrar = async (event?: React.FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    setError("");
    setCargando(true);
    try {
      const respuesta = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ centroId, codigoAcceso: codigo }),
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
    <main className="mx-auto grid min-h-[calc(100vh-4.5rem)] max-w-[1400px] gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
      <section className="lg:col-span-6" aria-labelledby="login-hero-title">
        <span className="lexi-chip bg-orange-100 text-orange-900">Acceso institucional B2B</span>
        <h1 id="login-hero-title" className="mt-4 text-4xl font-black leading-tight sm:text-5xl">
          Un puente entre todas las <span className="text-orange-700">formas de aprender</span>
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-700">
          Entra con el código de tu centro. Tu institución, tu alumnado y sus apoyos de accesibilidad aparecerán listos en el aula.
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {centros.map((centro) => (
            <article key={centro.id} className="rounded-3xl border p-4" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}>
              <p className="text-sm font-black">{centro.nombre}</p>
              <p className="mt-1 text-xs text-slate-600">{centro.tipo_centro.replaceAll("_", " ")} · {centro.ciudad}</p>
              <p className="mt-2 text-xs font-bold text-teal-800">{centro.plan_licencia.replaceAll("_", " ")}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="lg:col-span-6" aria-labelledby="login-card-title">
        <div className="lexi-card p-6 lg:p-8" data-focus-block="true" data-focus-target="true">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-indigo-900 text-white">
              <IconBridge className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Paso único</p>
              <h2 id="login-card-title" className="text-xl font-black">Entrar al aula</h2>
            </div>
          </div>

          <button type="button" aria-label="Escuchar las instrucciones de acceso en voz alta" onClick={escucharInstrucciones} className="lexi-btn-secondary mb-5 w-full text-xs">
            <IconVolume className="h-4 w-4" />
            Escuchar instrucciones
          </button>
          <audio ref={audioRef} aria-label="Instrucciones de acceso en audio" preload="none" />

          <form onSubmit={(evento) => void entrar(evento)} className="space-y-4">
            <div>
              <label htmlFor="login-centro" className="lexi-label">Institución educativa</label>
              <select
                id="login-centro"
                value={centroId}
                onChange={(evento) => setCentroId(Number(evento.target.value))}
                className="lexi-input text-base"
              >
                {centros.map((centro) => (
                  <option key={centro.id} value={centro.id}>{centro.nombre}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="login-codigo" className="lexi-label">Código de Acceso Institucional</label>
              <div className="flex gap-2">
                <input
                  id="login-codigo"
                  type={visible ? "text" : "password"}
                  value={codigo}
                  onChange={(evento) => setCodigo(evento.target.value.toLocaleUpperCase("es"))}
                  maxLength={40}
                  autoComplete="off"
                  className="lexi-input text-base uppercase"
                  placeholder="Ej. CIUDAD2026"
                />
                <button
                  type="button"
                  aria-label="Mostrar u ocultar código de acceso"
                  onClick={() => setVisible((actual) => !actual)}
                  className="lexi-btn-secondary px-3"
                >
                  <IconEye className="h-5 w-5" />
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-2xl border border-amber-500 bg-amber-50 p-3 text-sm font-bold text-amber-900">
                {error}
              </p>
            )}

            <button type="submit" disabled={cargando} className="lexi-btn-primary w-full py-3 text-base">
              {cargando ? "Validando…" : "Entrar al aula"}
            </button>
          </form>

          <div className="mt-7 border-t pt-5" style={{ borderColor: "var(--border-subtle)" }}>
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-600">Credenciales de demostración · 1 clic</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {centros.map((centro) => (
                <button
                  key={centro.id}
                  type="button"
                  aria-label={`Rellenar acceso de ${centro.nombre} con código ${centro.codigo_acceso}`}
                  onClick={() => {
                    setCentroId(centro.id);
                    setCodigo(centro.codigo_acceso);
                    setError("");
                    sensorial.activarPulso("voice");
                  }}
                  className="min-h-12 rounded-2xl border p-3 text-left transition hover:border-orange-500 hover:bg-orange-50"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <span className="block truncate text-xs font-bold">{centro.nombre}</span>
                  <span className="block font-mono text-[11px] text-orange-800">{centro.codigo_acceso}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
