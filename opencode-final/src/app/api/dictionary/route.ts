import type { NextRequest } from "next/server";

import { isApiError, requireApiRole, requireApiSession } from "@/lib/api-auth";
import { createSigno, getSignos } from "@/lib/db";
import { errorResponse, okResponse, readObject, readString } from "@/lib/validation";

export const dynamic = "force-dynamic";

function isSafeUrl(value: string): boolean {
  if (!value) return true;
  if (value.startsWith("/")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

export async function GET() {
  const session = await requireApiSession();
  if (isApiError(session)) return session;
  try {
    const signos = await getSignos(session.centroId);
    return okResponse({ signos });
  } catch {
    return errorResponse("No se pudo leer el diccionario LSE", 500);
  }
}

export async function POST(request: NextRequest) {
  const session = await requireApiRole(["docente", "admin_centro"]);
  if (isApiError(session)) return session;
  const raw: unknown = await request.json().catch(() => null);
  const body = readObject(raw);
  if (!body) return errorResponse("Cuerpo JSON no válido");

  const palabraClave = readString(body, "palabraClave", 80);
  const glosaLse = readString(body, "glosaLse", 80);
  const categoria = readString(body, "categoria", 60);
  const configuracionManual = readString(body, "configuracionManual", 120);
  const ubicacionEspacial = readString(body, "ubicacionEspacial", 120);
  const movimiento = readString(body, "movimiento", 150);
  const expresionFacial = readString(body, "expresionFacial", 100);
  const urlFoto = readString(body, "urlFoto", 500, false) ?? "";
  const urlVideo = readString(body, "urlVideo", 500, false) ?? "";

  if (!palabraClave || !glosaLse || !categoria || !configuracionManual || !ubicacionEspacial || !movimiento || !expresionFacial) {
    return errorResponse("Faltan campos obligatorios del signo o superan la longitud permitida");
  }
  if (!isSafeUrl(urlFoto) || !isSafeUrl(urlVideo)) {
    return errorResponse("La URL de foto/vídeo debe ser https o una ruta interna segura");
  }

  try {
    const signo = await createSigno({
      centroId: session.centroId,
      urlFoto, urlVideo, palabraClave, glosaLse, categoria,
      configuracionManual, ubicacionEspacial, movimiento, expresionFacial,
    });
    return okResponse({ signo }, 201);
  } catch {
    return errorResponse("No se pudo añadir el signo", 500);
  }
}
