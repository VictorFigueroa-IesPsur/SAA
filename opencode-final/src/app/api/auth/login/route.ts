import type { NextRequest } from "next/server";

import { COOKIE_SESSION, cookieSessionOptions, firmarSession } from "@/lib/auth";
import { getCentroPorId, getUsuarioAuthPorId, getUsuarioPorEmailCentro, guardarPinUsuario } from "@/lib/db";
import { hashPin, isPinFormat, verifyPin } from "@/lib/password";
import { errorResponse, okResponse, readObject, readPositiveInt, readString } from "@/lib/validation";

export const dynamic = "force-dynamic";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 20;
const attempts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const current = attempts.get(key);
  if (!current || current.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (current.count >= MAX_ATTEMPTS) return false;
  current.count += 1;
  return true;
}

function demoPinAllowed(): boolean {
  return process.env.ALLOW_DEMO_PIN === "true" || process.env.NODE_ENV !== "production";
}

export async function POST(request: NextRequest) {
  const raw: unknown = await request.json().catch(() => null);
  const body = readObject(raw);
  if (!body) return errorResponse("Cuerpo JSON no válido");

  const centroId = readPositiveInt(body.centroId);
  const usuarioId = readPositiveInt(body.usuarioId);
  const email = readString(body, "email", 150)?.toLowerCase() ?? null;
  const pin = readString(body, "pin", 20);
  const codigoAcceso = readString(body, "codigoAcceso", 40); // compatibilidad legacy

  if (centroId === null) return errorResponse("Selecciona un centro");
  if ((!usuarioId && !email) || !pin) return errorResponse("Selecciona usuario e introduce el PIN");
  if (!isPinFormat(pin)) return errorResponse("El PIN debe tener entre 4 y 8 dígitos");

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!checkRateLimit(`${ip}:${centroId}:${usuarioId ?? email}`)) {
    return errorResponse("Demasiados intentos. Espera unos minutos e inténtalo de nuevo.", 429);
  }

  try {
    const centro = await getCentroPorId(centroId);
    if (!centro) return errorResponse("Centro no encontrado", 404);

    // Compatibilidad: si se envía código de acceso, debe coincidir.
    if (codigoAcceso && centro.codigo_acceso !== codigoAcceso.toLocaleUpperCase("es")) {
      return errorResponse("Código de acceso institucional incorrecto", 401);
    }

    const usuario = usuarioId
      ? await getUsuarioAuthPorId(usuarioId)
      : await getUsuarioPorEmailCentro(email!, centroId);
    if (!usuario || usuario.centro_id !== centroId) return errorResponse("Credenciales incorrectas", 401);

    let ok = false;
    if (usuario.pin_hash) {
      ok = verifyPin(pin, usuario.pin_hash);
    } else if (demoPinAllowed() && pin === "1234") {
      // Fallback demo controlado: si no hay hash, permitir PIN demo y guardarlo.
      ok = true;
      try {
        await guardarPinUsuario(usuario.id, hashPin(pin));
      } catch {
        // Si la columna no existe, seguimos sin bloquear el acceso demo.
      }
    }

    if (!ok) return errorResponse("Credenciales incorrectas", 401);

    const respuesta = okResponse({
      centro: { id: centro.id, nombre: centro.nombre, plan_licencia: centro.plan_licencia },
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre_completo,
        rol: usuario.rol,
        perfil_accesibilidad: usuario.perfil_accesibilidad,
        preferencia_contraste: usuario.preferencia_contraste,
        escala_fuente: usuario.escala_fuente,
      },
    });
    respuesta.cookies.set(COOKIE_SESSION, firmarSession({ centroId: centro.id, usuarioId: usuario.id, exp: 0 }), cookieSessionOptions());
    // Limpia cookie legacy
    respuesta.cookies.set("lexibridge_center_id", "", { path: "/", maxAge: 0 });
    return respuesta;
  } catch (error) {
    const detalle = error instanceof Error ? error.message : String(error);
    console.error(`[lexibridge] login: ${detalle}`);
    return errorResponse("No se pudo iniciar sesión. Revisa la conexión con la base de datos.", 503);
  }
}
