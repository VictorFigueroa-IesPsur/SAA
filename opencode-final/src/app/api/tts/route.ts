import type { NextRequest } from "next/server";

import { isApiError, requireApiSession } from "@/lib/api-auth";
import { synthesizeEdgeTts } from "@/lib/edge-tts";
import { rateLimit } from "@/lib/rate-limit";
import { errorResponse, okResponse, readObject, readString } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_TEXTO = 1200;

export async function GET(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`tts:${ip}`, 30, 10 * 60 * 1000)) {
    return errorResponse("Demasiadas solicitudes de voz. Espera unos minutos.", 429);
  }

  const texto = (request.nextUrl.searchParams.get("q") ?? "").trim();
  if (!texto || texto.length > MAX_TEXTO) {
    return errorResponse("Parámetro q no válido (1–1200 caracteres)");
  }

  try {
    const audio = await synthesizeEdgeTts(texto);
    if (audio.byteLength < 64) {
      return errorResponse("No se pudo sintetizar el audio en este momento", 502);
    }
    return new Response(new Uint8Array(audio), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "private, max-age=3600",
        "Content-Length": String(audio.byteLength),
      },
    });
  } catch (error) {
    const detalle = error instanceof Error ? error.message : String(error);
    console.error(`[lexibridge] Error TTS: ${detalle}`);
    return errorResponse("No se pudo sintetizar el audio en este momento", 502);
  }
}

export async function POST(request: NextRequest) {
  const session = await requireApiSession();
  if (isApiError(session)) return session;
  if (!rateLimit(`tts:${session.usuarioId}`, 60, 10 * 60 * 1000)) {
    return errorResponse("Demasiadas solicitudes de voz. Espera unos minutos.", 429);
  }
  const raw: unknown = await request.json().catch(() => null);
  const body = readObject(raw);
  if (!body) return errorResponse("Cuerpo JSON no válido");
  const texto = readString(body, "texto", MAX_TEXTO);
  if (texto === null) return errorResponse("Texto no válido o demasiado largo");
  return okResponse({ url: `/api/tts?q=${encodeURIComponent(texto)}` });
}
