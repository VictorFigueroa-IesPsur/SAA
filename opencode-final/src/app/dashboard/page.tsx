import { AppChrome } from "@/components/AppChrome";
import { InclusionMetricsBoard } from "@/components/InclusionMetricsBoard";
import { requireCentro } from "@/lib/auth";
import { getCentroPorId, getKpisCentro, getMateriales, getSesiones, getUsuarios } from "@/lib/db";
import { safely } from "@/lib/page-data";
import type { Centro, KpisCentro, Material, Sesion, Usuario } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const centroId = await requireCentro();
  const [centro, usuarios, materiales, sesiones, kpis] = await Promise.all([
    safely<Centro | null>(() => getCentroPorId(centroId), null),
    safely<Usuario[]>(() => getUsuarios(centroId), []),
    safely<Material[]>(() => getMateriales(centroId), []),
    safely<Sesion[]>(() => getSesiones(centroId), []),
    safely<KpisCentro>(() => getKpisCentro(centroId), {
      totalMateriales: 0,
      totalSesiones: 0,
      minutosAhorrados: 0,
      distribucion: [],
    }),
  ]);

  return (
    <AppChrome centro={centro} usuarios={usuarios}>
      <InclusionMetricsBoard
        centro={centro}
        usuarios={usuarios}
        materiales={materiales}
        sesiones={sesiones}
        kpis={kpis}
      />
    </AppChrome>
  );
}
