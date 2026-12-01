import type { NextRequest } from "next/server";

import { deleteMaterial, getMaterialPorId } from "@/lib/db";
import { errorResponse, okResponse, readPositiveInt } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const materialId = readPositiveInt(id);
  if (materialId === null) return errorResponse("Identificador de material no válido");

  try {
    const material = await getMaterialPorId(materialId);
    if (!material) return errorResponse("Material no encontrado", 404);
    return okResponse({ material });
  } catch {
    return errorResponse("No se pudo leer el material", 500);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const materialId = readPositiveInt(id);
  if (materialId === null) return errorResponse("Identificador de material no válido");

  try {
    const eliminado = await deleteMaterial(materialId);
    if (!eliminado) return errorResponse("Material no encontrado", 404);
    return okResponse({ id: materialId });
  } catch {
    return errorResponse("No se pudo eliminar el material", 500);
  }
}
