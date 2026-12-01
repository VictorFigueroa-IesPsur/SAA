import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import type { NextRequest } from "next/server";

import { errorResponse, okResponse, readObject, readString } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_TEXTO = 800;
const VOZ_ES = "es-ES-ElviraNeural";

async function sintetizar(texto: string): Promise<Buffer> {
  const tts = new MsEdgeTTS();
  try {
    await tts.setMetadata(VOZ_ES, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(texto);
    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      audioStream.on("data", (chunk: Buffer) => chunks.push(Buffer.from(chunk)));
      audioStream.on("end", () => resolve());
      audioStream.on("error", (error: unknown) => reject(error));
    });
    return Buffer.concat(chunks);
  } finally {
    tts.close();
  }
}

export async function GET(request: NextRequest) {
  const texto = (request.nextUrl.searchParams.get("q") ?? "").trim();
  if (!texto || texto.length > MAX_TEXTO) {
    return errorResponse("Parámetro q no válido (1–800 caracteres)");
  }

  try {
    const audio = await sintetizar(texto);
    if (audio.byteLength < 64) {
      return errorResponse("No se pudo sintetizar el audio en este momento", 502);
    }
    return new Response(new Uint8Array(audio), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=3600",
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
  const raw: unknown = await request.json().catch(() => null);
  const body = readObject(raw);
  if (!body) return errorResponse("Cuerpo JSON no válido");

  const texto = readString(body, "texto", MAX_TEXTO);
  if (texto === null) return errorResponse("Texto no válido o demasiado largo");

  return okResponse({ url: `/api/tts?q=${encodeURIComponent(texto)}` });
}