"use client";

import Link from "next/link";

import { IconBrain, IconCheck, IconEar, IconEye, IconHands, IconPlay, IconUsers } from "@/components/Icons";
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
      etiqueta: "El aula",
      descripcion: "Qué hace LexiBridge",
      icono: IconPlay,
      contenido: (
        <div className="grid gap-5 xl:grid-cols-12">
          <article className="lexi-station xl:col-span-7" style={{ ["--station-color" as string]: "#0f766e" }}>
            <p className="lexi-kicker">Aula Sensorial Adaptativa</p>
            <h2 className="mt-4 max-w-2xl text-3xl font-black leading-[1.05] tracking-tight sm:text-5xl">
              Cada alumno entra por <span style={{ color: "#0f766e" }}>su puerta</span>.
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-relaxed opacity-80">
              Un solo apunte se convierte en voz, subtítulos, ideas clave espaciadas y Lengua de Signos Española. La interfaz se reconfigura en tiempo real según el perfil de cada estudiante.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/login" className="lexi-btn-primary px-5 py-3">
                <IconPlay className="h-5 w-5" /> Entrar con mi centro
              </Link>
              <Link href="/estudio" className="lexi-btn-secondary px-5 py-3" onClick={() => sensorial.activarPulso("success")}>
                Ver el estudio
              </Link>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {[
                ["4", "modos sensoriales"],
                ["0 €", "APIs de pago"],
                ["100%", "datos en MariaDB"],
              ].map(([valor, texto]) => (
                <div key={texto} className="rounded-2xl border px-4 py-3" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface-alt)" }}>
                  <p className="text-2xl font-black" style={{ color: "#115e59" }}>{valor}</p>
                  <p className="text-[11px] font-semibold uppercase tracking-wider opacity-70">{texto}</p>
                </div>
              ))}
            </div>
          </article>

          <div className="grid gap-4 sm:grid-cols-2 xl:col-span-5 xl:grid-cols-1">
            {MODULOS.map((modulo, i) => (
              <Link
                key={modulo.etiqueta}
                href={modulo.ruta}
                aria-label={`Ir al módulo ${modulo.etiqueta}: ${modulo.detalle}`}
                onClick={() => sensorial.activarPulso("voice")}
                className="lexi-station flex min-h-28 items-center gap-4"
                style={{ ["--station-color" as string]: modulo.color }}
              >
                <span
                  className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white shadow-sm"
                  style={{ background: modulo.color }}
                >
                  <modulo.icono className="h-7 w-7" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[11px] font-black uppercase tracking-[0.18em] opacity-45">Estación 0{i + 1}</span>
                  <span className="block text-lg font-black">{modulo.etiqueta}</span>
                  <span className="block text-sm opacity-70">{modulo.detalle}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "como-funciona",
      etiqueta: "Ruta",
      descripcion: "De apunte a adaptación",
      icono: IconBrain,
      modulo: "cognitivo",
      contenido: (
        <div className="grid gap-4 md:grid-cols-2">
          {[
            ["01", "Sube el apunte", "Pega el texto original y describe la imagen o diagrama.", "#c2410c"],
            ["02", "Elige el perfil", "Lectura Calma, Baja Visión, Dislexia/TDAH o Alerta Visual.", "#1d4ed8"],
            ["03", "Genera los modos", "Voz MP3, subtítulos, ideas clave y glosas LSE.", "#15803d"],
            ["04", "Guarda y mide", "MariaDB conserva materiales y métricas de impacto del centro.", "#7c3aed"],
          ].map(([numero, titulo, texto, color]) => (
            <article key={numero} className="lexi-station" style={{ ["--station-color" as string]: color }}>
              <div className="flex items-start gap-4">
                <span className="lexi-number" style={{ color, opacity: 0.22 }}>{numero}</span>
                <div className="pt-2">
                  <h3 className="text-lg font-black">{titulo}</h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed opacity-75">{texto}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      ),
    },
    {
      id: "centros",
      etiqueta: "Centros",
      descripcion: "Acceso institucional real",
      icono: IconUsers,
      contenido: (
        <div>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="lexi-kicker">Red educativa</p>
              <h3 className="mt-2 text-2xl font-black">Centros conectados al aula</h3>
            </div>
            <p className="max-w-md text-sm opacity-70">Cada centro entra con su código y ve solo su alumnado y sus materiales.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {centros.map((centro, indice) => (
              <article key={centro.id} className="lexi-station" style={{ ["--station-color" as string]: "#0f766e" }}>
                <span className="lexi-center-badge">{String(indice + 1).padStart(2, "0")}</span>
                <p className="mt-4 text-base font-black leading-tight">{centro.nombre}</p>
                <p className="mt-2 text-xs opacity-70">{centro.ciudad} · {centro.tipo_centro.replaceAll("_", " ")}</p>
                <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-900">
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
    <div className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <section className="lexi-hero mb-8" aria-labelledby="landing-hero-title">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="mb-5 inline-flex items-center gap-3 rounded-full bg-white/10 px-3 py-2 ring-1 ring-white/15">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/lexibridge-logo.png" alt="Logotipo de LexiBridge" className="h-10 w-10 rounded-xl object-cover" />
              <span className="text-xs font-black uppercase tracking-[0.2em] text-amber-200">Plataforma educativa inclusiva</span>
            </div>
            <h1 id="landing-hero-title" className="max-w-4xl text-4xl font-black leading-[0.98] tracking-tight sm:text-6xl">
              LexiBridge
              <span className="mt-2 block text-2xl font-bold text-teal-100 sm:text-4xl">un puente entre todas las formas de aprender.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
              Adapta materiales educativos a visual, auditivo, cognitivo y Lengua de Signos Española desde una sola plataforma.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1">
            {[
              { valor: `${centros.length}`, texto: "centros educativos" },
              { valor: "4", texto: "perfiles de acceso" },
              { valor: "WCAG", texto: "controles en tiempo real" },
            ].map((item) => (
              <div key={item.texto} className="rounded-2xl bg-white/10 px-4 py-4 ring-1 ring-white/15 backdrop-blur-sm">
                <p className="text-3xl font-black text-amber-200">{item.valor}</p>
                <p className="text-xs font-semibold uppercase tracking-wider text-white/75">{item.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SectionTabs tabs={tabs} ariaLabel="Secciones de LexiBridge" idBase="inicio" />
    </div>
  );
}