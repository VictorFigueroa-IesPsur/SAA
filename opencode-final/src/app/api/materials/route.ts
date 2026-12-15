import type { NextRequest } from "next/server";

import { isApiError, requireApiRole, requireApiSession } from "@/lib/api-auth";
import { createMaterial, getMateriales } from "@/lib/db";
import { errorResponse, okResponse, readBoundedInt, readObject, readPositiveInt, readString, readStringArray } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await requireApiSession();
  if (isApiError(session)) return session;
  try {
    const materiales = await getMateriales(session.centroId);
    return okResponse({ materiales });
  } catch {
    return errorResponse("No se pudieron leer los materiales", 500);
  }
}

export async function POST(request: NextRequest) {
  const session = await requireApiRole(["docente", "admin_centro"]);
  if (isApiError(session)) return session;

  const raw: unknown = await request.json().catch(() => null);
  const body = readObject(raw);
  if (!body) return errorResponse("Cuerpo JSON no válido");

  const asignatura = readString(body, "asignatura", 100);
  const titulo = readString(body, "titulo", 180);
  const contenido = readString(body, "contenido", 100000);
  const versionLecturaFacil = readString(body, "versionLecturaFacil", 100000);
  const descripcionVisualAudio = readString(body, "descripcionVisualAudio", 10000, false);
  const transcripcionClase = readString(body, "transcripcionClase", 100000, false);
  const pasosCognitivos = readStringArray(body.pasosCognitivos, 50);
  const glosasLse = readStringArray(body.glosasLse, 60);
  const origenPdfNombre = readString(body, "origenPdfNombre", 255, false);
  const origenPdfPaginas = body.origenPdfPaginas === null || body.origenPdfPaginas === undefined ? null : readPositiveInt(body.origenPdfPaginas);
  const origenPdfPaginasOcr = body.origenPdfPaginasOcr === null || body.origenPdfPaginasOcr === undefined ? null : readBoundedInt(body.origenPdfPaginasOcr, 0, 500, 0);

  if (!asignatura || !titulo || !contenido || !versionLecturaFacil || descripcionVisualAudio === null || transcripcionClase === null || !pasosCognitivos || !glosasLse) {
    return errorResponse("Faltan campos obligatorios o superan la longitud permitida");
  }

  try {
    const material = await createMaterial({
      centroId: session.centroId,
      autorId: session.usuarioId,
      asignatura,
      titulo,
      contenido,
      versionLecturaFacil,
      pasosCognitivos,
      descripcionVisualAudio,
      transcripcionClase,
      glosasLse,
      latenciaMs: readBoundedInt(body.latenciaMs, 1, 10000, 18),
      tiempoAhorradoSeg: readBoundedInt(body.tiempoAhorradoSeg, 0, 86400, 360),
      origenPdfNombre: origenPdfNombre || null,
      origenPdfPaginas,
      origenPdfPaginasOcr,
    });
    return okResponse({ material }, 201);
  } catch {
    return errorResponse("No se pudo guardar el material", 500);
  }
}
