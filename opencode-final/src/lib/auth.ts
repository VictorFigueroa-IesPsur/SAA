import { createHmac, timingSafeEqual } from "node:crypto";

export const COOKIE_SESSION = "lexibridge_session";
export const COOKIE_CENTRO = "lexibridge_center_id"; // legacy name cleanup
const SESSION_TTL_SECONDS = 60 * 60 * 8;

export type SessionRole = "admin_centro" | "docente" | "estudiante";

export interface Session {
  centroId: number;
  usuarioId: number;
  rol: SessionRole;
  exp: number;
}

interface SessionTokenPayload {
  centroId: number;
  usuarioId: number;
  exp: number;
}

function secreto(): string {
  const value = process.env.AUTH_SECRET?.trim();
  if (value) return value;
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET es obligatorio en producción");
  }
  return "lexibridge-dev-secret-cambiar-en-produccion";
}

function sign(raw: string): string {
  return createHmac("sha256", secreto()).update(raw).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const aa = Buffer.from(a);
  const bb = Buffer.from(b);
  return aa.length === bb.length && timingSafeEqual(aa, bb);
}

export function firmarSession(payload: SessionTokenPayload): string {
  const exp = payload.exp > 0 ? payload.exp : Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const raw = `v2|${payload.centroId}|${payload.usuarioId}|${exp}`;
  return `v2.${payload.centroId}.${payload.usuarioId}.${exp}.${sign(raw)}`;
}

export function verificarSessionToken(token: string | undefined | null): SessionTokenPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 5 || parts[0] !== "v2") return null;
  const [, centroRaw, usuarioRaw, expRaw, firma] = parts;
  if (!/^\d+$/.test(centroRaw) || !/^\d+$/.test(usuarioRaw) || !/^\d+$/.test(expRaw) || !firma) return null;
  const raw = `v2|${centroRaw}|${usuarioRaw}|${expRaw}`;
  const esperada = sign(raw);
  if (!safeEqual(firma, esperada)) return null;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return null;
  const centroId = Number(centroRaw);
  const usuarioId = Number(usuarioRaw);
  if (centroId <= 0 || usuarioId <= 0) return null;
  return { centroId, usuarioId, exp };
}

export function cookieSessionOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export async function getSessionToken(): Promise<SessionTokenPayload | null> {
  const { cookies } = await import("next/headers");
  const jar = await cookies();
  const token = jar.get(COOKIE_SESSION)?.value;
  return verificarSessionToken(token);
}

export async function getSesionCentroId(): Promise<number | null> {
  const session = await getSessionToken();
  return session?.centroId ?? null;
}

export async function requireCentro(): Promise<number> {
  const centroId = await getSesionCentroId();
  if (centroId === null) {
    const { redirect } = await import("next/navigation");
    redirect("/login");
  }
  return centroId as number;
}
