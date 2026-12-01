import type { NextRequest } from "next/server";

import { COOKIE_CENTRO, firmarCentro } from "@/lib/auth";
import { getCentroPorId } from "@/lib/db";
import { errorResponse, okResponse, readObject, readPositiveInt, readString } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const raw: unknown = await request.json().catch(() => null);
  const body = readObject(raw);
  if (!body) return errorResponse("Cuerpo JSON no válido");

  const centroId = readPositiveInt(body.centroId);
  const codigo = readString(body, "codigoAcceso", 40);
  if (centroId === null || codigo === null) {
    return errorResponse("Selecciona un centro y escribe el código de acceso");
  }

  try {
    const centro = await getCentroPorId(centroId);
    if (!centro || centro.codigo_acceso !== codigo.toLocaleUpperCase("es")) {
      return errorResponse("Código de acceso institucional incorrecto", 401);
    }

    const respuesta = okResponse({
      centro: { id: centro.id, nombre: centro.nombre, plan_licencia: centro.plan_licencia },
    });
    respuesta.cookies.set(COOKIE_CENTRO, firmarCentro(centro.id), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    return respuesta;
  } catch (error) {
    const detalle = error instanceof Error ? error.message : String(error);
    console.error(`[lexibridge] Fallo validando acceso contra MariaDB: ${detalle}`);
    return errorResponse("No se pudo conectar con MariaDB. Revisa las variables DB_* en Vercel.", 503);
  }
}
