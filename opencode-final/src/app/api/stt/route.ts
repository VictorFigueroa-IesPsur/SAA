import type { NextRequest } from "next/server";

import { isApiError, requireApiSession } from "@/lib/api-auth";
import { rateLimit } from "@/lib/rate-limit";
import { errorResponse, okResponse } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_BYTES = 10 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const session = await requireApiSession();
  if (isApiError(session)) return session;
  if (!rateLimit(`stt:${session.usuarioId}`, 20, 10 * 60 * 1000)) {
    return errorResponse("Demasiadas solicitudes de transcripción. Espera unos minutos.", 429);
  }

  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    return errorResponse("STT no configurado: falta GROQ_API_KEY en el servidor", 503);
  }

  try {
    const form = await request.formData();
    const archivo = form.get("audio");
    if (!(archivo instanceof File)) {
      return errorResponse("Falta el archivo de audio");
    }
    if (archivo.size <= 0 || archivo.size > MAX_BYTES) {
      return errorResponse("Archivo de audio no válido o demasiado grande");
    }

    const groqForm = new FormData();
    groqForm.append("file", archivo, archivo.name || "audio.webm");
    groqForm.append("model", "whisper-large-v3-turbo");
    groqForm.append("language", "es");
    groqForm.append("response_format", "json");

    const respuesta = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: groqForm,
      cache: "no-store",
    });

    if (!respuesta.ok) {
      const detalle = await respuesta.text().catch(() => "");
      console.error(`[lexibridge] Error STT Groq ${respuesta.status}: ${detalle.slice(0, 300)}`);
      return errorResponse("No se pudo transcribir el audio en este momento", 502);
    }

    const datos = (await respuesta.json()) as { text?: string };
    const texto = typeof datos.text === "string" ? datos.text.trim() : "";
    if (!texto) return errorResponse("No se detectó voz en el audio", 422);

    return okResponse({ texto, motor: "groq-whisper-large-v3-turbo" });
  } catch (error) {
    const detalle = error instanceof Error ? error.message : String(error);
    console.error(`[lexibridge] Error STT: ${detalle}`);
    return errorResponse("No se pudo transcribir el audio", 500);
  }
}
