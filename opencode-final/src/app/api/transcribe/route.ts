import type { NextRequest } from "next/server";

import { getSesionCentroId } from "@/lib/auth";
import { createSesion, getUsuarios } from "@/lib/db";
import {
  errorResponse,
  okResponse,
  readBoundedInt,
  readObject,
  readStringArray,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const centroId = await getSesionCentroId();
  if (centroId === null) return errorResponse("Inicia sesión institucional para guardar la transcripción", 401);

  const raw: unknown = await request.json().catch(() => null);
  const body = readObject(raw);
  if (!body) return errorResponse("Cuerpo JSON no válido");

  const lineas = readStringArray(body.lineas, 40);
  if (lineas === null) return errorResponse("Lista de transcripción no válida");

  const transcripcion = lineas.join("\n");
  if (!transcripcion.trim()) return errorResponse("No hay transcripción que guardar");

  try {
    const usuarios = await getUsuarios(centroId);
    const docente =
      usuarios.find((usuario) => usuario.rol === "docente" || usuario.rol === "admin_centro") ?? usuarios[0];
    if (!docente) return errorResponse("El centro no tiene usuarios registrados", 400);
    const motor = typeof body.motor === "string" && body.motor.length <= 60 ? body.motor : "web-speech-stt";

    const sesion = await createSesion({
      centroId,
      usuarioId: docente.id,
      materialId: null,
      modulo: "auditivo",
      motorProcesamiento: motor.slice(0, 60),
      latenciaMs: readBoundedInt(body.latenciaMs, 1, 10000, 20),
      tiempoAhorradoSeg: readBoundedInt(body.tiempoAhorradoSeg, 0, 86400, 120),
    });

    return okResponse({ transcripcion, sesion });
  } catch {
    return errorResponse("No se pudo guardar la transcripción en MariaDB", 500);
  }
}
