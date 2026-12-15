import type { NextRequest } from "next/server";

import { getUsuarios } from "@/lib/db";
import { errorResponse, okResponse, parseOptionalCentroId } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const centroId = parseOptionalCentroId(request.nextUrl.searchParams.get("centroId"));
  if (centroId === "invalid" || centroId === null) return errorResponse("centroId no válido");
  try {
    const usuarios = await getUsuarios(centroId);
    return okResponse({
      usuarios: usuarios.map((u) => ({ id: u.id, nombre: u.nombre_completo, rol: u.rol })),
    });
  } catch {
    return errorResponse("No se pudieron cargar los usuarios del centro", 500);
  }
}
