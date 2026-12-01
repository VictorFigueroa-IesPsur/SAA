import type { NextRequest } from "next/server";

import { createMaterial, getMateriales, getUsuarioPorId } from "@/lib/db";
import {
  errorResponse,
  okResponse,
  parseOptionalCentroId,
  readBoundedInt,
  readObject,
  readPositiveInt,
  readString,
  readStringArray,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const centroId = parseOptionalCentroId(request.nextUrl.searchParams.get("centroId"));
  if (centroId === "invalid") return errorResponse("centroId no válido");

  try {
    const materiales = await getMateriales(centroId ?? undefined);
    return okResponse({ materiales });
  } catch {
    return errorResponse("No se pudieron leer los materiales de MariaDB", 500);
  }
}

export async function POST(request: NextRequest) {
  const raw: unknown = await request.json().catch(() => null);
  const body = readObject(raw);
  if (!body) return errorResponse("Cuerpo JSON no válido");

  const centroId = readPositiveInt(body.centroId);
  const autorId = readPositiveInt(body.autorId);
  const asignatura = readString(body, "asignatura", 100);
  const titulo = readString(body, "titulo", 180);
  const contenido = readString(body, "contenido", 20000);
  const versionLecturaFacil = readString(body, "versionLecturaFacil", 20000);
  const descripcionVisualAudio = readString(body, "descripcionVisualAudio", 5000, false);
  const transcripcionClase = readString(body, "transcripcionClase", 20000, false);
  const pasosCognitivos = readStringArray(body.pasosCognitivos, 20);
  const glosasLse = readStringArray(body.glosasLse, 30);

  if (
    centroId === null ||
    autorId === null ||
    asignatura === null ||
    titulo === null ||
    contenido === null ||
    versionLecturaFacil === null ||
    descripcionVisualAudio === null ||
    transcripcionClase === null ||
    pasosCognitivos === null ||
    glosasLse === null
  ) {
    return errorResponse("Faltan campos obligatorios o superan la longitud permitida");
  }

  try {
    const autor = await getUsuarioPorId(autorId);
    if (!autor || autor.centro_id !== centroId) {
      return errorResponse("El autor seleccionado no pertenece al centro indicado");
    }
    if (autor.rol === "estudiante") {
      return errorResponse("Los alumnos no pueden crear contenidos. Selecciona un docente o administrador.", 403);
    }

    const material = await createMaterial({
      centroId,
      autorId,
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
    });

    return okResponse({ material }, 201);
  } catch {
    return errorResponse("No se pudo guardar la adaptación en MariaDB", 500);
  }
}
