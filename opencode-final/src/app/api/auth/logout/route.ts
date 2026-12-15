import { NextResponse } from "next/server";

import { COOKIE_CENTRO, COOKIE_SESSION } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  const respuesta = NextResponse.json({ ok: true, data: { cerrado: true } });
  respuesta.cookies.set(COOKIE_SESSION, "", { path: "/", maxAge: 0 });
  respuesta.cookies.set(COOKIE_CENTRO, "", { path: "/", maxAge: 0 });
  return respuesta;
}
