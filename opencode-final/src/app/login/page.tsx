import { AppChrome } from "@/components/AppChrome";
import { LoginClient } from "@/components/LoginClient";
import { CENTROS_DEMO } from "@/lib/demo-centros";
import { safely } from "@/lib/page-data";
import { getCentros } from "@/lib/db";
import type { Centro } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const centrosDb = await safely<Centro[]>(getCentros, [], "cargar centros en login");
  const centros = centrosDb.length > 0 ? centrosDb : CENTROS_DEMO;

  return (
    <AppChrome centro={null} usuarios={[]} mostrarPasaporte={false}>
      <LoginClient centros={centros} modoDemo={centrosDb.length === 0} />
    </AppChrome>
  );
}
