import type { NextRequest } from "next/server";

import { createSigno, getSignos } from "@/lib/db";
import {
  errorResponse,
  okResponse,
  parseOptionalCentroId,
  readObject,
  readPositiveInt,
  readString,
} from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const centroId = parseOptionalCentroId(request.nextUrl.searchParams.get("centroId"));
  if (centroId === "invalid") return errorResponse("centroId no válido");

  try {
    const signos = await getSignos(centroId ?? undefined);
    return okResponse({ signos });
  } catch {
    return errorResponse("No se pudo leer el diccionario LSE de MariaDB", 500);
  }
}

export async function POST(request: NextRequest) {
  const raw: unknown = await request.json().catch(() => null);
  const body = readObject(raw);
  if (!body) return errorResponse("Cuerpo JSON no válido");

  const centroId = readPositiveInt(body.centroId);
  const palabraClave = readString(body, "palabraClave", 80);
  const glosaLse = readString(body, "glosaLse", 80);
  const categoria = readString(body, "categoria", 60);
  const configuracionManual = readString(body, "configuracionManual", 120);
  const ubicacionEspacial = readString(body, "ubicacionEspacial", 120);
  const movimiento = readString(body, "movimiento", 150);
  const expresionFacial = readString(body, "expresionFacial", 100);
  const urlFoto = readString(body, "urlFoto", 500, false) ?? "";
  const urlVideo = readString(body, "urlVideo", 500, false) ?? "";

  if (
    centroId === null ||
    palabraClave === null ||
    glosaLse === null ||
    categoria === null ||
    configuracionManual === null ||
    ubicacionEspacial === null ||
    movimiento === null ||
    expresionFacial === null
  ) {
    return errorResponse("Faltan campos obligatorios del signo o superan la longitud permitida");
  }

  try {
    const signo = await createSigno({
      centroId,
      urlFoto,
      urlVideo,
      palabraClave,
      glosaLse,
      categoria,
      configuracionManual,
      ubicacionEspacial,
      movimiento,
      expresionFacial,
    });
    return okResponse({ signo }, 201);
  } catch {
    return errorResponse("No se pudo añadir el signo al diccionario", 500);
  }
}
