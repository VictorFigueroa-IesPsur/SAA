"use client";

import Link from "next/link";

import { IconBrain, IconEar, IconEye, IconHands, IconPlay } from "@/components/Icons";
import { useSensorial } from "@/components/SensorialProvider";
import type { Centro } from "@/lib/types";

const MODULOS = [
  { etiqueta: "Visual", detalle: "Voz y descripción de imágenes", icono: IconEye, color: "#c2410c", ruta: "/estudio" },
  { etiqueta: "Auditiva", detalle: "Subtítulos y transcripción", icono: IconEar, color: "#1d4ed8", ruta: "/estudio" },
  { etiqueta: "Cognitiva", detalle: "Lectura Fácil paso a paso", icono: IconBrain, color: "#15803d", ruta: "/estudio" },
  { etiqueta: "Lengua de Signos", detalle: "Glosas LSE con fotografías", icono: IconHands, color: "#7c3aed", ruta: "/signos" },
];

export function LandingClient({ centros }: { centros: Centro[] }) {
  const sensorial = useSensorial();

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-8">
      <section className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <span className="lexi-chip bg-orange-100 text-orange-900">Aula Sensorial Adaptativa</span>
          <h1 className="mt-5 text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl">
            Un puente entre todas las <span className="text-orange-700">formas de aprender</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed opacity-80">
            Un solo apunte se convierte en voz, subtítulos, Lectura Fácil y Lengua de Signos Española.
            La interfaz se adapta al perfil sensorial de cada alumno en tiempo real.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login" className="lexi-btn-primary px-5 py-3">
              <IconPlay className="h-5 w-5" /> Entrar con mi centro
            </Link>
            <Link href="/estudio" className="lexi-btn-secondary px-5 py-3" onClick={() => sensorial.activarPulso("success")}>
              Ver el estudio
            </Link>
          </div>
          <p className="mt-4 text-xs opacity-70">{centros.length} centros educativos conectados en MariaDB.</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5">
          {MODULOS.map((modulo) => (
            <Link
              key={modulo.etiqueta}
              href={modulo.ruta}
              aria-label={`Ir al módulo ${modulo.etiqueta}: ${modulo.detalle}`}
              onClick={() => sensorial.activarPulso("voice")}
              className="min-h-28 rounded-3xl border p-5 transition hover:-translate-y-1 hover:shadow-card"
              style={{ borderColor: modulo.color, background: "var(--bg-surface)" }}
            >
              <span className="inline-flex" style={{ color: modulo.color }}>
                <modulo.icono className="h-7 w-7" />
              </span>
              <p className="mt-4 text-base font-black">{modulo.etiqueta}</p>
              <p className="text-xs opacity-70">{modulo.detalle}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-16" aria-labelledby="centros-title">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Acceso institucional</p>
        <h2 id="centros-title" className="mt-1 text-2xl font-black">Tu centro, tus alumnos, tus apoyos</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {centros.map((centro) => (
            <article key={centro.id} className="rounded-3xl border p-5" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}>
              <p className="text-sm font-black">{centro.nombre}</p>
              <p className="mt-2 text-xs opacity-70">{centro.ciudad} · {centro.tipo_centro.replaceAll("_", " ")}</p>
              <p className="mt-3 text-xs font-bold text-teal-800">{centro.alumnos_activos} alumnos activos</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
