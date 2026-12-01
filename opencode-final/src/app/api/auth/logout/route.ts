import { NextResponse } from "next/server";

import { COOKIE_CENTRO } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  const respuesta = NextResponse.json({ ok: true, data: { cerrado: true } });
  respuesta.cookies.delete(COOKIE_CENTRO);
  return respuesta;
}
