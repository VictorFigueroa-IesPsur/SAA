import type { NextRequest } from "next/server";

import { createSesion, getSesiones } from "@/lib/db";
import {
  errorResponse,
  MODULOS_VALIDOS,
  okResponse,
  parseOptionalCentroId,
  readBoundedInt,
  readObject,
  readPositiveInt,
  readString,
} from "@/lib/validation";
import type { ModuloSesion } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const centroId = parseOptionalCentroId(request.nextUrl.searchParams.get("centroId"));
  if (centroId === "invalid") return errorResponse("centroId no válido");

  try {
    const sesiones = await getSesiones(centroId ?? undefined);
    return okResponse({ sesiones });
  } catch {
    return errorResponse("No se pudieron leer las sesiones de accesibilidad", 500);
  }
}

export async function POST(request: NextRequest) {
  const raw: unknown = await request.json().catch(() => null);
  const body = readObject(raw);
  if (!body) return errorResponse("Cuerpo JSON no válido");

  const centroId = readPositiveInt(body.centroId);
  const usuarioId = readPositiveInt(body.usuarioId);
  const materialIdRaw = body.materialId;
  const materialId =
    materialIdRaw === null || materialIdRaw === undefined ? null : readPositiveInt(materialIdRaw);
  const modulo = readString(body, "modulo", 30) as ModuloSesion | null;
  const motorProcesamiento = readString(body, "motorProcesamiento", 60);

  if (
    centroId === null ||
    usuarioId === null ||
    (materialIdRaw !== null && materialIdRaw !== undefined && materialId === null) ||
    modulo === null ||
    !MODULOS_VALIDOS.includes(modulo) ||
    motorProcesamiento === null
  ) {
    return errorResponse("Datos de sesión no válidos");
  }

  try {
    const sesion = await createSesion({
      centroId,
      usuarioId,
      materialId,
      modulo,
      motorProcesamiento,
      latenciaMs: readBoundedInt(body.latenciaMs, 1, 10000, 20),
      tiempoAhorradoSeg: readBoundedInt(body.tiempoAhorradoSeg, 0, 86400, 60),
    });
    return okResponse({ sesion }, 201);
  } catch {
    return errorResponse("No se pudo registrar la sesión de accesibilidad", 500);
  }
}
