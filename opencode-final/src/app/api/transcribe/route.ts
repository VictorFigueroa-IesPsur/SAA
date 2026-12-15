import type { NextRequest } from "next/server";

import { isApiError, requireApiSession } from "@/lib/api-auth";
import { createSesion } from "@/lib/db";
import { errorResponse, okResponse, readBoundedInt, readObject, readStringArray } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const session = await requireApiSession();
  if (isApiError(session)) return session;

  const raw: unknown = await request.json().catch(() => null);
  const body = readObject(raw);
  if (!body) return errorResponse("Cuerpo JSON no válido");

  const lineas = readStringArray(body.lineas, 40);
  if (lineas === null) return errorResponse("Lista de transcripción no válida");

  const transcripcion = lineas.join("\n");
  if (!transcripcion.trim()) return errorResponse("No hay transcripción que guardar");

  try {
    const motor = typeof body.motor === "string" && body.motor.length <= 60 ? body.motor : "web-speech-stt";
    const sesion = await createSesion({
      centroId: session.centroId,
      usuarioId: session.usuarioId,
      materialId: null,
      modulo: "auditivo",
      motorProcesamiento: motor.slice(0, 60),
      latenciaMs: readBoundedInt(body.latenciaMs, 1, 10000, 20),
      tiempoAhorradoSeg: readBoundedInt(body.tiempoAhorradoSeg, 0, 86400, 120),
    });
    return okResponse({ transcripcion, sesion });
  } catch {
    return errorResponse("No se pudo guardar la transcripción", 500);
  }
}
