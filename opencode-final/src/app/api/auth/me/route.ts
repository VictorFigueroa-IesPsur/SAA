import { getSesionCentroId } from "@/lib/auth";
import { getCentroPorId } from "@/lib/db";
import { errorResponse, okResponse } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const centroId = await getSesionCentroId();
  if (centroId === null) return okResponse({ centro: null });

  try {
    const centro = await getCentroPorId(centroId);
    return okResponse({ centro });
  } catch {
    return errorResponse("No se pudo leer la sesión institucional", 500);
  }
}
