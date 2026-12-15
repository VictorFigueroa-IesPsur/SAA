import { NextResponse } from "next/server";

import { getSessionToken } from "@/lib/auth";
import { getUsuarioPorId } from "@/lib/db";
import type { Usuario } from "@/lib/types";

export interface ApiSession {
  centroId: number;
  usuarioId: number;
  usuario: Usuario;
}

export function unauthorized(): NextResponse {
  return NextResponse.json({ ok: false, error: "Sesión no válida o expirada" }, { status: 401 });
}

export function forbidden(message = "No tienes permisos para esta acción"): NextResponse {
  return NextResponse.json({ ok: false, error: message }, { status: 403 });
}

export async function requireApiSession(): Promise<ApiSession | NextResponse> {
  try {
    const token = await getSessionToken();
    if (!token) return unauthorized();
    const usuario = await getUsuarioPorId(token.usuarioId);
    if (!usuario || usuario.centro_id !== token.centroId) return unauthorized();
    return { centroId: token.centroId, usuarioId: token.usuarioId, usuario };
  } catch {
    return unauthorized();
  }
}

export async function requireApiRole(
  roles: Array<Usuario["rol"]>,
): Promise<ApiSession | NextResponse> {
  const session = await requireApiSession();
  if (session instanceof NextResponse) return session;
  if (!roles.includes(session.usuario.rol)) return forbidden();
  return session;
}

export function isApiError(value: unknown): value is NextResponse {
  return value instanceof NextResponse;
}
