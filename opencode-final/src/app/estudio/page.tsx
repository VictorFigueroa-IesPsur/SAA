import { AppChrome } from "@/components/AppChrome";
import { EstudioClient } from "@/components/EstudioClient";
import { requireCentro } from "@/lib/auth";
import { getCentroPorId, getSignos, getUsuarios } from "@/lib/db";
import { safely } from "@/lib/page-data";
import type { Centro, Signo, Usuario } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EstudioPage() {
  const centroId = await requireCentro();
  const [centro, usuarios, signos] = await Promise.all([
    safely<Centro | null>(() => getCentroPorId(centroId), null),
    safely<Usuario[]>(() => getUsuarios(centroId), []),
    safely<Signo[]>(() => getSignos(centroId), []),
  ]);

  return (
    <AppChrome centro={centro} usuarios={usuarios}>
      <EstudioClient centroId={centroId} usuarios={usuarios} signos={signos} />
    </AppChrome>
  );
}
