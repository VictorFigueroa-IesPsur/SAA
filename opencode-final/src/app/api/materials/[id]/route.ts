import type { NextRequest } from "next/server";

import { isApiError, requireApiRole, requireApiSession } from "@/lib/api-auth";
import { deleteMaterial, getMaterialPorIdCentro, updateMaterial } from "@/lib/db";
import { errorResponse, okResponse, readObject, readPositiveInt, readString, readStringArray, readBoundedInt } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface RouteContext { params: Promise<{ id: string }>; }

export async function GET(_request: NextRequest, context: RouteContext) {
  const session = await requireApiSession();
  if (isApiError(session)) return session;
  const { id } = await context.params;
  const materialId = readPositiveInt(id);
  if (materialId === null) return errorResponse("Identificador de material no válido");
  try {
    const material = await getMaterialPorIdCentro(materialId, session.centroId);
    if (!material) return errorResponse("Material no encontrado", 404);
    return okResponse({ material });
  } catch {
    return errorResponse("No se pudo leer el material", 500);
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const session = await requireApiRole(["docente", "admin_centro"]);
  if (isApiError(session)) return session;
  const { id } = await context.params;
  const materialId = readPositiveInt(id);
  if (materialId === null) return errorResponse("Identificador de material no válido");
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
    const existente = await getMaterialPorIdCentro(materialId, session.centroId);
    if (!existente) return errorResponse("Material no encontrado", 404);
    const material = await updateMaterial({
      id: materialId,
      centroId: session.centroId,
      asignatura, titulo, contenido, versionLecturaFacil, pasosCognitivos,
      descripcionVisualAudio, transcripcionClase, glosasLse,
      origenPdfNombre: origenPdfNombre || existente.origen_pdf_nombre || null,
      origenPdfPaginas: origenPdfPaginas ?? existente.origen_pdf_paginas ?? null,
      origenPdfPaginasOcr,
    });
    return okResponse({ material });
  } catch {
    return errorResponse("No se pudo actualizar el material", 500);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await requireApiRole(["docente", "admin_centro"]);
  if (isApiError(session)) return session;
  const { id } = await context.params;
  const materialId = readPositiveInt(id);
  if (materialId === null) return errorResponse("Identificador de material no válido");
  try {
    const eliminado = await deleteMaterial(materialId, session.centroId);
    if (!eliminado) return errorResponse("Material no encontrado", 404);
    return okResponse({ id: materialId });
  } catch {
    return errorResponse("No se pudo eliminar el material", 500);
  }
}
