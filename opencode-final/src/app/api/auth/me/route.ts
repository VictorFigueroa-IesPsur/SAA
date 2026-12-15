import { isApiError, requireApiSession } from "@/lib/api-auth";
import { okResponse } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await requireApiSession();
  if (isApiError(session)) return session;
  return okResponse({
    usuario: {
      id: session.usuario.id,
      nombre: session.usuario.nombre_completo,
      rol: session.usuario.rol,
      centroId: session.usuario.centro_id,
      perfil_accesibilidad: session.usuario.perfil_accesibilidad,
      preferencia_contraste: session.usuario.preferencia_contraste,
      escala_fuente: session.usuario.escala_fuente,
    },
  });
}
