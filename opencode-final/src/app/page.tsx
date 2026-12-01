import { LexiApp } from "@/components/LexiApp";
import {
  getCentros,
  getKpisCentro,
  getMateriales,
  getSesiones,
  getSignos,
  getUsuarios,
} from "@/lib/db";
import type { Centro, KpisCentro, Material, Sesion, Signo, Usuario } from "@/lib/types";

export const dynamic = "force-dynamic";

const kpisVacios: KpisCentro = {
  totalMateriales: 0,
  totalSesiones: 0,
  minutosAhorrados: 0,
  distribucion: [],
};

async function safely<T>(loader: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await loader();
  } catch {
    return fallback;
  }
}

export default async function HomePage() {
  const [centros, usuarios, materiales, signos, sesiones, kpis] = await Promise.all([
    safely<Centro[]>(getCentros, []),
    safely<Usuario[]>(getUsuarios, []),
    safely<Material[]>(getMateriales, []),
    safely<Signo[]>(getSignos, []),
    safely<Sesion[]>(getSesiones, []),
    safely<KpisCentro>(() => getKpisCentro(1), kpisVacios),
  ]);

  return (
    <LexiApp
      centros={centros}
      usuarios={usuarios}
      materialesIniciales={materiales}
      signosIniciales={signos}
      sesionesIniciales={sesiones}
      kpisIniciales={kpis}
    />
  );
}
