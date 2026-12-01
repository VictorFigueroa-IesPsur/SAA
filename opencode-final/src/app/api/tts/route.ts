import type { NextRequest } from "next/server";

import { errorResponse, okResponse, readObject, readString } from "@/lib/validation";

export const dynamic = "force-dynamic";

const MAX_TEXTO = 500;

function urlAudio(texto: string): string {
  return `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=es&q=${encodeURIComponent(texto)}`;
}

export async function GET(request: NextRequest) {
  const texto = (request.nextUrl.searchParams.get("q") ?? "").trim();
  if (!texto || texto.length > MAX_TEXTO) {
    return errorResponse("Parámetro q no válido (1–500 caracteres)");
  }

  try {
    const respuesta = await fetch(urlAudio(texto), {
      headers: { "User-Agent": "Mozilla/5.0" },
      cache: "no-store",
    });
    if (!respuesta.ok) throw new Error(`TTS ${respuesta.status}`);
    const audio = await respuesta.arrayBuffer();
    return new Response(audio, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=3600",
        "Content-Length": String(audio.byteLength),
      },
    });
  } catch {
    return errorResponse("No se pudo sintetizar el audio en este momento", 502);
  }
}

export async function POST(request: NextRequest) {
  const raw: unknown = await request.json().catch(() => null);
  const body = readObject(raw);
  if (!body) return errorResponse("Cuerpo JSON no válido");

  const texto = readString(body, "texto", MAX_TEXTO);
  if (texto === null) return errorResponse("Texto no válido o demasiado largo");

  return okResponse({ url: `/api/tts?q=${encodeURIComponent(texto)}` });
}
