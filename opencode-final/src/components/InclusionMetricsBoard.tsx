"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { IconBrain, IconEar, IconEye, IconHands, IconLayers, IconUsers } from "@/components/Icons";
import { useSensorial } from "@/components/SensorialProvider";
import { SectionTabs, type SeccionTab } from "@/components/SectionTabs";
import type { Centro, KpisCentro, Material, ModuloPrioritario, Sesion, Usuario } from "@/lib/types";

interface InclusionMetricsBoardProps {
  centro: Centro | null;
  usuarios: Usuario[];
  materiales: Material[];
  sesiones: Sesion[];
  kpis: KpisCentro;
}

const APOYOS: Array<{
  id: ModuloPrioritario;
  nombre: string;
  perfil: Usuario["perfil_accesibilidad"][];
  color: string;
  icono: typeof IconEye;
}> = [
  { id: "visual", nombre: "Apoyo visual", perfil: ["visual"], color: "#c2410c", icono: IconEye },
  { id: "auditivo", nombre: "Apoyo auditivo", perfil: ["auditiva"], color: "#1d4ed8", icono: IconEar },
  { id: "cognitivo", nombre: "Apoyo cognitivo", perfil: ["cognitiva"], color: "#15803d", icono: IconBrain },
  { id: "signos", nombre: "Lengua de Signos", perfil: ["lengua_signos"], color: "#7c3aed", icono: IconHands },
  { id: "multimodal", nombre: "Multimodal", perfil: ["multimodal", "ninguno"], color: "#0f766e", icono: IconLayers },
];

export function InclusionMetricsBoard({ centro, usuarios, materiales, sesiones, kpis }: InclusionMetricsBoardProps) {
  const sensorial = useSensorial();
  const [perfilFiltro, setPerfilFiltro] = useState<ModuloPrioritario | "todos">("todos");

  const cobertura = useMemo(() => {
    const conNecesidad = usuarios.filter((usuario) => usuario.perfil_accesibilidad !== "ninguno");
    const cubiertos = conNecesidad.filter(() =>
      materiales.some((material) => material.glosas_lse.length > 0 || material.pasos_cognitivos.length > 0),
    );
    return conNecesidad.length === 0 ? 100 : Math.round((cubiertos.length / conNecesidad.length) * 100);
  }, [usuarios, materiales]);

  const usuariosFiltrados = useMemo(() => {
    if (perfilFiltro === "todos") return usuarios;
    const apoyo = APOYOS.find((item) => item.id === perfilFiltro);
    return usuarios.filter((usuario) => apoyo?.perfil.includes(usuario.perfil_accesibilidad));
  }, [usuarios, perfilFiltro]);

  const tabs: SeccionTab[] = [
    {
      id: "resumen",
      etiqueta: "Resumen de impacto",
      descripcion: "Cobertura y métricas del centro",
      icono: IconLayers,
      contenido: (
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="lexi-card p-6 lg:col-span-5" aria-labelledby="anillo-title">
            <h2 id="anillo-title" className="text-lg font-black">Cobertura accesible</h2>
            <div className="mt-5 grid place-items-center"><ProgressRing value={cobertura} color="#15803d" /></div>
            <p className="mt-4 text-center text-sm opacity-75">{kpis.totalMateriales} materiales · {kpis.totalSesiones} sesiones</p>
          </section>
          <section className="lexi-card p-6 lg:col-span-7" aria-labelledby="kpis-title">
            <h2 id="kpis-title" className="text-lg font-black">Impacto del centro</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <Kpi valor={kpis.minutosAhorrados} etiqueta="Minutos ahorrados" color="#c2410c" />
              <Kpi valor={sesiones.length} etiqueta="Sesiones registradas" color="#1d4ed8" />
              <Kpi valor={materiales.length} etiqueta="Materiales disponibles" color="#15803d" />
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {kpis.distribucion.length === 0 && <p className="text-sm opacity-70">Aún no hay sesiones registradas.</p>}
              {kpis.distribucion.map((item) => (
                <span key={item.modulo} className="lexi-chip bg-slate-100 text-slate-800">{item.modulo}: {item.total}</span>
              ))}
            </div>
          </section>
        </div>
      ),
    },
    {
      id: "apoyos",
      etiqueta: "Mapa de apoyos",
      descripcion: "Necesidades del aula",
      icono: IconUsers,
      contenido: (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {APOYOS.map((apoyo) => {
            const total = usuarios.filter((usuario) => apoyo.perfil.includes(usuario.perfil_accesibilidad)).length;
            const activo = perfilFiltro === apoyo.id;
            return (
              <button
                key={apoyo.id}
                type="button"
                aria-label={`Filtrar ${apoyo.nombre}, ${total} alumnos`}
                aria-pressed={activo}
                onClick={() => {
                  setPerfilFiltro(apoyo.id);
                  sensorial.definirModulo(apoyo.id);
                  sensorial.activarPulso("voice");
                }}
                className={`min-h-28 rounded-3xl border p-5 text-left transition ${activo ? "ring-4 ring-orange-500/30" : ""}`}
                style={{ borderColor: apoyo.color, background: "var(--bg-surface-alt)" }}
              >
                <span className="inline-flex" style={{ color: apoyo.color }}><apoyo.icono className="h-6 w-6" /></span>
                <p className="mt-4 text-sm font-black">{apoyo.nombre}</p>
                <p className="text-xs opacity-70">{total} alumnos</p>
              </button>
            );
          })}
        </div>
      ),
    },
    {
      id: "alumnado",
      etiqueta: "Alumnado",
      descripcion: `${usuariosFiltrados.length} perfiles visibles`,
      icono: IconBrain,
      modulo: "cognitivo",
      contenido: (
        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm opacity-75">Selecciona un apoyo en la pestaña anterior para filtrar esta lista.</p>
            <button type="button" aria-label="Mostrar todos los alumnos" onClick={() => setPerfilFiltro("todos")} className="lexi-btn-secondary px-3 text-xs">
              <IconUsers className="h-4 w-4" /> Ver todos
            </button>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {usuariosFiltrados.map((usuario) => (
              <li key={usuario.id} className="rounded-3xl border p-5" style={{ borderColor: "var(--border-subtle)" }}>
                <p className="text-sm font-black">{usuario.nombre_completo}</p>
                <p className="mt-1 text-xs opacity-70">{usuario.perfil_accesibilidad.replaceAll("_", " ")}</p>
                <Link
                  href="/estudio"
                  aria-label={`Adaptar material para ${usuario.nombre_completo}`}
                  onClick={() => sensorial.activarPulso("success")}
                  className="lexi-btn-primary mt-4 w-full text-xs"
                >
                  Adaptar material
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto w-full max-w-none px-2 py-4 sm:px-3 lg:px-4 lg:py-6">
      <header className="lexi-page-header">
        <p className="lexi-kicker">Panel de impacto inclusivo</p>
        <h1 className="mt-3 max-w-4xl text-3xl font-black tracking-tight sm:text-5xl">{centro?.nombre ?? "Centro educativo"}</h1>
        <p className="mt-4 max-w-2xl text-sm opacity-75 sm:text-base">
          Datos reales de MariaDB · {centro?.alumnos_activos ?? 0} alumnos activos · plan {centro?.plan_licencia ?? "—"}
        </p>
      </header>
      <SectionTabs tabs={tabs} ariaLabel="Secciones del panel inclusivo" idBase="dashboard" />
    </div>
  );
}

function ProgressRing({ value, color }: { value: number; color: string }) {
  const radio = 70;
  const circunferencia = 2 * Math.PI * radio;
  return (
    <div className="relative h-52 w-52">
      <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90" role="img" aria-label={`Cobertura accesible ${value} por ciento`}>
        <circle cx="90" cy="90" r={radio} fill="none" stroke="currentColor" strokeWidth="14" opacity="0.15" />
        <circle cx="90" cy="90" r={radio} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" strokeDasharray={circunferencia} strokeDashoffset={circunferencia * (1 - Math.min(100, Math.max(0, value)) / 100)} />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-3xl font-black">{value}%</span>
    </div>
  );
}

function Kpi({ valor, etiqueta, color }: { valor: number; etiqueta: string; color: string }) {
  return (
    <div className="rounded-2xl border p-5" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface-alt)" }}>
      <p className="text-3xl font-black" style={{ color }}>{valor}</p>
      <p className="mt-1 text-xs font-semibold opacity-75">{etiqueta}</p>
    </div>
  );
}
