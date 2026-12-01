import { AppChrome } from "@/components/AppChrome";
import { LandingClient } from "@/components/LandingClient";
import { safely } from "@/lib/page-data";
import { getCentros, getUsuarios } from "@/lib/db";
import type { Centro, Usuario } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [centros, usuarios] = await Promise.all([
    safely<Centro[]>(getCentros, []),
    safely<Usuario[]>(getUsuarios, []),
  ]);

  return (
    <AppChrome centro={null} usuarios={usuarios}>
      <LandingClient centros={centros} />
    </AppChrome>
  );
}
