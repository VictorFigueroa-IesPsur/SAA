import type { Centro, KpisCentro, Material, Sesion, Signo } from "@/lib/types";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const payload: unknown = await response.json().catch(() => ({}));
  const typed = payload as { ok?: boolean; data?: T; error?: string };
  if (!response.ok || typed.ok === false) {
    throw new Error(typed.error ?? "Error de comunicación con el servidor");
  }
  return typed.data as T;
}

export function fetchMateriales(_centroId?: number): Promise<{ materiales: Material[] }> {
  return request(`/api/materials`);
}

export function fetchSignos(_centroId?: number): Promise<{ signos: Signo[] }> {
  return request(`/api/dictionary`);
}

export function fetchSesiones(_centroId?: number): Promise<{ sesiones: Sesion[] }> {
  return request(`/api/sessions`);
}

export function saveMaterial(body: Record<string, unknown>): Promise<{ material: Material }> {
  return request("/api/materials", { method: "POST", body: JSON.stringify(body) });
}

export function updateMaterial(id: number, body: Record<string, unknown>): Promise<{ material: Material }> {
  return request(`/api/materials/${id}`, { method: "PUT", body: JSON.stringify(body) });
}

export function removeMaterial(id: number): Promise<{ id: number }> {
  return request(`/api/materials/${id}`, { method: "DELETE" });
}

export function saveSigno(body: Record<string, unknown>): Promise<{ signo: Signo }> {
  return request("/api/dictionary", { method: "POST", body: JSON.stringify(body) });
}

export function saveSesion(body: Record<string, unknown>): Promise<{ sesion: Sesion }> {
  return request("/api/sessions", { method: "POST", body: JSON.stringify(body) });
}

export function recalcularKpis(materiales: Material[], sesiones: Sesion[]): KpisCentro {
  const totalSesiones = sesiones.length;
  const distribucionMap = new Map<string, { total: number; segundos: number }>();
  for (const sesion of sesiones) {
    const actual = distribucionMap.get(sesion.modulo) ?? { total: 0, segundos: 0 };
    distribucionMap.set(sesion.modulo, { total: actual.total + 1, segundos: actual.segundos + sesion.tiempo_ahorrado_seg });
  }
  const orden: KpisCentro["distribucion"] = [...distribucionMap.entries()]
    .map(([modulo, value]) => ({
      modulo: modulo as KpisCentro["distribucion"][number]["modulo"],
      total: value.total,
      porcentaje: totalSesiones === 0 ? 0 : Math.round((value.total / totalSesiones) * 100),
      tiempo_ahorrado_seg: value.segundos,
    }))
    .sort((a, b) => b.total - a.total);

  return {
    totalMateriales: materiales.length,
    totalSesiones,
    minutosAhorrados: Math.round(sesiones.reduce((sum, sesion) => sum + sesion.tiempo_ahorrado_seg, 0) / 60),
    distribucion: orden,
  };
}

export function centroPorId(centros: Centro[], id: number): Centro | undefined {
  return centros.find((centro) => centro.id === id);
}
