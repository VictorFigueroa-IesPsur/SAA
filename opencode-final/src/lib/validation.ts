import { NextResponse } from "next/server";

import type { ModuloSesion } from "@/lib/types";

export const MODULOS_VALIDOS: ModuloSesion[] = [
  "visual",
  "auditivo",
  "cognitivo",
  "signos_a_voz",
  "voz_a_signos",
];

export function errorResponse(message: string, status = 400): NextResponse {
  return NextResponse.json({ ok: false, error: message }, { status });
}

export function okResponse<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ ok: true, data }, { status });
}

export function readObject(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

export function readString(
  body: Record<string, unknown>,
  key: string,
  maxLength: number,
  required = true,
): string | null {
  const value = body[key];
  if (typeof value !== "string") return required ? null : "";
  const trimmed = value.trim();
  if (required && trimmed.length === 0) return null;
  if (trimmed.length > maxLength) return null;
  return trimmed;
}

export function readPositiveInt(value: unknown): number | null {
  if (typeof value === "number" && Number.isInteger(value) && value > 0) return value;
  if (typeof value === "string" && /^\d+$/.test(value)) {
    const parsed = Number(value);
    return parsed > 0 ? parsed : null;
  }
  return null;
}

export function readBoundedInt(value: unknown, min: number, max: number, fallback: number): number {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, Math.round(parsed)));
}

export function readStringArray(value: unknown, maxItems: number): string[] | null {
  if (!Array.isArray(value) || value.length > maxItems) return null;
  const result: string[] = [];
  for (const item of value) {
    if (typeof item !== "string" || item.length > 500) return null;
    result.push(item.trim());
  }
  return result;
}

export function parseOptionalCentroId(value: string | null): number | null | "invalid" {
  if (value === null || value === "") return null;
  return readPositiveInt(value) ?? "invalid";
}
