import type { NextRequest } from "next/server";

import { isApiError, requireApiSession } from "@/lib/api-auth";
import { createSesion, getSesiones } from "@/lib/db";
import { errorResponse, MODULOS_VALIDOS, okResponse, readBoundedInt, readObject, readPositiveInt, readString } from "@/lib/validation";
import type { ModuloSesion } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await requireApiSession();
  if (isApiError(session)) return session;
  try {
    const sesiones = await getSesiones(session.centroId);
    return okResponse({ sesiones });
  } catch {
    return errorResponse("No se pudieron leer las sesiones", 500);
  }
}

export async function POST(request: NextRequest) {
  const session = await requireApiSession();
  if (isApiError(session)) return session;
  const raw: unknown = await request.json().catch(() => null);
  const body = readObject(raw);
  if (!body) return errorResponse("Cuerpo JSON no válido");

  const materialIdRaw = body.materialId;
  const materialId = materialIdRaw === null || materialIdRaw === undefined ? null : readPositiveInt(materialIdRaw);
  const modulo = readString(body, "modulo", 30) as ModuloSesion | null;
  const motorProcesamiento = readString(body, "motorProcesamiento", 60);

  if ((materialIdRaw !== null && materialIdRaw !== undefined && materialId === null) || modulo === null || !MODULOS_VALIDOS.includes(modulo) || motorProcesamiento === null) {
    return errorResponse("Datos de sesión no válidos");
  }

  try {
    const sesion = await createSesion({
      centroId: session.centroId,
      usuarioId: session.usuarioId,
      materialId,
      modulo,
      motorProcesamiento,
      latenciaMs: readBoundedInt(body.latenciaMs, 1, 10000, 20),
      tiempoAhorradoSeg: readBoundedInt(body.tiempoAhorradoSeg, 0, 86400, 60),
    });
    return okResponse({ sesion }, 201);
  } catch {
    return errorResponse("No se pudo registrar la sesión", 500);
  }
}
