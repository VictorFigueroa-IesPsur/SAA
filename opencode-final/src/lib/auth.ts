import { createHmac, timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const COOKIE_CENTRO = "lexibridge_center_id";

function secreto(): string {
  return process.env.AUTH_SECRET ?? "lexibridge-secret-local-cambiar-en-produccion";
}

export function firmarCentro(centroId: number): string {
  const payload = String(centroId);
  const firma = createHmac("sha256", secreto()).update(payload).digest("base64url");
  return `${payload}.${firma}`;
}

export async function getSesionCentroId(): Promise<number | null> {
  const jar = await cookies();
  const valor = jar.get(COOKIE_CENTRO)?.value;
  if (!valor) return null;

  const [payload, firma] = valor.split(".");
  if (!payload || !firma || !/^\d+$/.test(payload)) return null;

  const esperada = createHmac("sha256", secreto()).update(payload).digest("base64url");
  const a = Buffer.from(firma);
  const b = Buffer.from(esperada);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  const id = Number(payload);
  return id > 0 ? id : null;
}

export async function requireCentro(): Promise<number> {
  const centroId = await getSesionCentroId();
  if (centroId === null) redirect("/login");
  return centroId;
}
