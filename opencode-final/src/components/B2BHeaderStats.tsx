"use client";

import {
  IconBook,
  IconBridge,
  IconClock,
  IconLayers,
  IconUsers,
} from "@/components/Icons";
import type { Centro, KpisCentro, ModuloSesion } from "@/lib/types";

interface B2BHeaderStatsProps {
  centros: Centro[];
  centroActivo: Centro | null;
  onCentroChange: (id: number) => void;
  kpis: KpisCentro;
  docentesActivos: number;
}

const TIPO_LABELS: Record<Centro["tipo_centro"], string> = {
  Colegio: "Colegio",
  Instituto: "Instituto",
  Formacion_Profesional: "Formación Profesional",
  Universidad: "Universidad",
};

const MODULO_LABELS: Record<ModuloSesion, string> = {
  visual: "Visual",
  auditivo: "Auditivo",
  cognitivo: "Cognitivo",
  signos_a_voz: "Signos → voz",
  voz_a_signos: "Voz → signos",
};

const MODULO_COLORES: Record<ModuloSesion, string> = {
  visual: "bg-amber-500",
  auditivo: "bg-sky-500",
  cognitivo: "bg-emerald-500",
  signos_a_voz: "bg-violet-500",
  voz_a_signos: "bg-fuchsia-500",
};

export function B2BHeaderStats({
  centros,
  centroActivo,
  onCentroChange,
  kpis,
  docentesActivos,
}: B2BHeaderStatsProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-teal-500/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 left-1/4 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />

      <div className="relative mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7" data-focus-block="true">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-300/40 bg-teal-400/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-teal-200">
              <IconBridge className="h-4 w-4" />
              SaaS educativo inclusivo · B2B
            </div>
            <h1 className="text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Un puente entre todas las{" "}
              <span className="text-teal-300">formas de aprender</span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-indigo-100 sm:text-lg">
              Transforma apuntes y clases en experiencias accesibles para todo el alumnado:
              voz, subtítulos, Lectura Fácil y Lengua de Signos Española, sin APIs de pago.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="w-full max-w-xl">
                <label htmlFor="centro-select" className="mb-2 block text-xs font-bold uppercase tracking-wider text-indigo-200">
                  Institución educativa activa
                </label>
                <div className="relative">
                  <select
                    id="centro-select"
                    value={centroActivo?.id ?? ""}
                    onChange={(event) => onCentroChange(Number(event.target.value))}
                    className="w-full appearance-none rounded-xl border border-white/25 bg-white/10 px-4 py-3 pr-10 text-sm font-semibold text-white outline-none backdrop-blur focus:border-teal-300 focus:ring-2 focus:ring-teal-300/60 [&>option]:bg-indigo-950 [&>option]:text-white"
                  >
                    {centros.length === 0 && <option value="">Sin centros disponibles</option>}
                    {centros.map((centro) => (
                      <option key={centro.id} value={centro.id}>
                        {centro.nombre}
                      </option>
                    ))}
                  </select>
                  <span aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-teal-200">
                    ▾
                  </span>
                </div>
              </div>
              {centroActivo && (
                <div className="flex flex-wrap items-center gap-2 pb-1">
                  <span className="lexi-chip border border-white/20 bg-white/10 text-indigo-50">
                    {TIPO_LABELS[centroActivo.tipo_centro]}
                  </span>
                  <span className="lexi-chip border border-white/20 bg-white/10 text-indigo-50">
                    Plan {centroActivo.plan_licencia.replaceAll("_", " ")}
                  </span>
                  <span className="lexi-chip border border-white/20 bg-white/10 text-indigo-50">
                    {centroActivo.ciudad}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm lexi-focus-ring" data-focus-block="true">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-teal-200">Licencia institucional</p>
                  <p className="mt-1 text-lg font-bold">{centroActivo?.nombre ?? "—"}</p>
                </div>
                <IconLayers className="h-8 w-8 shrink-0 text-teal-300" />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-indigo-950/40 p-3">
                  <IconUsers className="mb-2 h-5 w-5 text-teal-300" />
                  <p className="text-2xl font-black tabular-nums">{centroActivo?.alumnos_activos.toLocaleString("es-ES") ?? 0}</p>
                  <p className="text-xs text-indigo-200">Alumnado activo</p>
                </div>
                <div className="rounded-xl bg-indigo-950/40 p-3">
                  <IconBook className="mb-2 h-5 w-5 text-teal-300" />
                  <p className="text-2xl font-black tabular-nums">{docentesActivos}</p>
                  <p className="text-xs text-indigo-200">Docentes y admins.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            titulo="Materiales adaptados"
            valor={kpis.totalMateriales.toLocaleString("es-ES")}
            detalle="Persistidos en MariaDB"
            icono={<IconBook className="h-6 w-6" />}
            tono="from-amber-400 to-orange-500"
          />
          <KpiCard
            titulo="Sesiones registradas"
            valor={kpis.totalSesiones.toLocaleString("es-ES")}
            detalle="Accesibilidad multimodal"
            icono={<IconLayers className="h-6 w-6" />}
            tono="from-sky-400 to-blue-600"
          />
          <KpiCard
            titulo="Tiempo ahorrado"
            valor={`${kpis.minutosAhorrados.toLocaleString("es-ES")} min`}
            detalle="Para el alumnado del centro"
            icono={<IconClock className="h-6 w-6" />}
            tono="from-emerald-400 to-teal-600"
          />
          <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm sm:col-span-2 xl:col-span-1" data-focus-block="true">
            <div className="mb-3 flex items-center gap-2">
              <IconLayers className="h-5 w-5 text-teal-300" />
              <p className="text-sm font-bold">Uso por módulo</p>
            </div>
            {kpis.distribucion.length === 0 ? (
              <p className="text-xs text-indigo-200">Aún no hay sesiones registradas para este centro.</p>
            ) : (
              <ul className="space-y-2.5">
                {kpis.distribucion.map((item) => (
                  <li key={item.modulo}>
                    <div className="mb-1 flex justify-between text-[11px] font-semibold text-indigo-100">
                      <span>{MODULO_LABELS[item.modulo]}</span>
                      <span className="tabular-nums">{item.porcentaje}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/20">
                      <div
                        className={`h-full rounded-full ${MODULO_COLORES[item.modulo]}`}
                        style={{ width: `${item.porcentaje}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function KpiCard({
  titulo,
  valor,
  detalle,
  icono,
  tono,
}: {
  titulo: string;
  valor: string;
  detalle: string;
  icono: React.ReactNode;
  tono: string;
}) {
  return (
    <div data-focus-block="true" className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm lexi-focus-ring">
      <div className={`mb-4 inline-grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${tono} text-slate-950`}>
        {icono}
      </div>
      <p className="text-3xl font-black tracking-tight tabular-nums">{valor}</p>
      <p className="mt-1 text-sm font-bold text-white">{titulo}</p>
      <p className="text-xs text-indigo-200">{detalle}</p>
    </div>
  );
}
