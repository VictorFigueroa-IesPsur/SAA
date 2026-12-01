import { AppChrome } from "@/components/AppChrome";
import { LoginClient } from "@/components/LoginClient";
import { safely } from "@/lib/page-data";
import { getCentros } from "@/lib/db";
import type { Centro } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const centros = await safely<Centro[]>(getCentros, []);

  return (
    <AppChrome centro={null} usuarios={[]} mostrarPasaporte={false}>
      <LoginClient centros={centros} />
    </AppChrome>
  );
}
