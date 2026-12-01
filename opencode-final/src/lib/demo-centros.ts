import type { Centro } from "@/lib/types";

/**
 * Respaldo para despliegues donde MariaDB no responde (por ejemplo, variables
 * DB_* mal configuradas en Vercel). El login sigue validando en servidor; estos
 * datos solo garantizan que la interfaz no quede sin opciones seleccionables.
 */
export const CENTROS_DEMO: Centro[] = [
  {
    id: 1,
    nombre: "IES Ciudad Jardín",
    tipo_centro: "Formacion_Profesional",
    ciudad: "Sevilla",
    plan_licencia: "Campus_Pro",
    alumnos_activos: 640,
    fecha_alta: "2026-09-01",
    codigo_acceso: "CIUDAD2026",
  },
  {
    id: 2,
    nombre: "Universidad Pablo de Olavide",
    tipo_centro: "Universidad",
    ciudad: "Sevilla",
    plan_licencia: "Enterprise_Red",
    alumnos_activos: 1850,
    fecha_alta: "2026-09-10",
    codigo_acceso: "UPO2026",
  },
  {
    id: 3,
    nombre: "Colegio San Francisco de Paula",
    tipo_centro: "Colegio",
    ciudad: "Sevilla",
    plan_licencia: "Campus_Pro",
    alumnos_activos: 420,
    fecha_alta: "2026-09-15",
    codigo_acceso: "SFPAULA2026",
  },
  {
    id: 4,
    nombre: "IES Nervión",
    tipo_centro: "Instituto",
    ciudad: "Sevilla",
    plan_licencia: "Starter_Aula",
    alumnos_activos: 310,
    fecha_alta: "2026-10-02",
    codigo_acceso: "NERVION2026",
  },
];
