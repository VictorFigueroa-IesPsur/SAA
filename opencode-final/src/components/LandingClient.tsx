"use client";

import Link from "next/link";

import { IconBrain, IconBridge, IconCheck, IconEar, IconEye, IconHands, IconPlay, IconUsers } from "@/components/Icons";
import { SectionTabs, type SeccionTab } from "@/components/SectionTabs";
import { useSensorial } from "@/components/SensorialProvider";
import type { Centro } from "@/lib/types";

const MODULOS = [
  { etiqueta: "Visual", detalle: "Voz y descripción de imágenes", icono: IconEye, color: "#c2410c", ruta: "/estudio" },
  { etiqueta: "Auditiva", detalle: "Subtítulos y transcripción", icono: IconEar, color: "#1d4ed8", ruta: "/estudio" },
  { etiqueta: "Cognitiva", detalle: "Simplifica y separa ideas", icono: IconBrain, color: "#15803d", ruta: "/estudio" },
  { etiqueta: "Lengua de Signos", detalle: "Glosas LSE con fotografías", icono: IconHands, color: "#7c3aed", ruta: "/signos" },
];

export function LandingClient({ centros }: { centros: Centro[] }) {
  const sensorial = useSensorial();

  const tabs: SeccionTab[] = [
    {
      id: "inicio",
      etiqueta: "Descubre LexiBridge",
      descripcion: "El aula que se adapta a cada alumno",
      icono: IconPlay,
      contenido: (
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <span className="lexi-chip bg-orange-100 text-orange-900">Aula Sensorial Adaptativa</span>
            <h2 className="mt-5 text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">
              Un puente entre todas las <span className="text-orange-700">formas de aprender</span>
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed opacity-80">
              Un solo apunte se convierte en voz, subtítulos, ideas clave espaciadas y Lengua de Signos Española. La interfaz se reconfigura en tiempo real según el perfil de cada estudiante.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login" className="lexi-btn-primary px-5 py-3">
                <IconPlay className="h-5 w-5" /> Entrar con mi centro
              </Link>
              <Link href="/estudio" className="lexi-btn-secondary px-5 py-3" onClick={() => sensorial.activarPulso("success")}>
                Ver el estudio
              </Link>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5">
            {MODULOS.map((modulo) => (
              <Link
                key={modulo.etiqueta}
                href={modulo.ruta}
                aria-label={`Ir al módulo ${modulo.etiqueta}: ${modulo.detalle}`}
                onClick={() => sensorial.activarPulso("voice")}
                className="min-h-32 rounded-3xl border p-5 transition hover:-translate-y-1 hover:shadow-card"
                style={{ borderColor: modulo.color, background: "var(--bg-surface)" }}
              >
                <span className="inline-flex" style={{ color: modulo.color }}><modulo.icono className="h-7 w-7" /></span>
                <p className="mt-4 text-base font-black">{modulo.etiqueta}</p>
                <p className="text-xs opacity-70">{modulo.detalle}</p>
              </Link>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "como-funciona",
      etiqueta: "Cómo funciona",
      descripcion: "Cuatro modos, una sola adaptación",
      icono: IconBrain,
      modulo: "cognitivo",
      contenido: (
        <ol className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            ["01", "Sube el apunte", "Pega el texto original y describe la imagen o diagrama."],
            ["02", "Elige el perfil", "Lectura Calma, Baja Visión, Dislexia/TDAH o Alerta Visual."],
            ["03", "Genera los modos", "Voz MP3, subtítulos, ideas clave y glosas LSE."],
            ["04", "Guarda y mide", "MariaDB conserva materiales y métricas de impacto del centro."],
          ].map(([numero, titulo, texto]) => (
            <li key={numero} className="rounded-3xl border p-5" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface-alt)" }}>
              <span className="lexi-number block">{numero}</span>
              <h3 className="mt-3 text-base font-black">{titulo}</h3>
              <p className="mt-2 text-sm opacity-75">{texto}</p>
            </li>
          ))}
        </ol>
      ),
    },
    {
      id: "centros",
      etiqueta: "Centros conectados",
      descripcion: "Acceso institucional real",
      icono: IconUsers,
      contenido: (
        <div>
          <p className="mb-5 text-sm opacity-75">Cada centro entra con su código y ve solo su alumnado y sus materiales.</p>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {centros.map((centro, indice) => (
              <article key={centro.id} className="rounded-3xl border p-5" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}>
                <span className="lexi-center-badge">{String(indice + 1).padStart(2, "0")}</span>
                <p className="mt-4 text-sm font-black">{centro.nombre}</p>
                <p className="mt-2 text-xs opacity-70">{centro.ciudad} · {centro.tipo_centro.replaceAll("_", " ")}</p>
                <p className="mt-3 flex items-center gap-1 text-xs font-bold text-teal-800">
                  <IconCheck className="h-4 w-4" /> {centro.alumnos_activos} alumnos activos
                </p>
              </article>
            ))}
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="lexi-hero mb-10">
        <div className="flex flex-wrap items-center gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/25"><IconBridge className="h-6 w-6" /></span>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-amber-200">Plataforma educativa inclusiva</p>
            <h1 className="text-2xl font-black sm:text-3xl">Bienvenido a tu aula sensorial</h1>
          </div>
        </div>
      </div>
      <SectionTabs tabs={tabs} ariaLabel="Secciones de LexiBridge" idBase="inicio" />
    </div>
  );
}
