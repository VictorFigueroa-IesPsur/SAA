import { getSignoPorId } from "@/lib/db";
import type { Signo } from "@/lib/types";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function xml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function poseDe(signo: Signo | null): string {
  const detalle = `${signo?.ubicacion_espacial ?? ""} ${signo?.configuracion_manual ?? ""} ${signo?.movimiento ?? ""}`.toLocaleLowerCase("es");
  if (detalle.includes("cruzados")) return "rotate(48 450 330)";
  if (detalle.includes("sien") || detalle.includes("frente")) return "rotate(-38 450 330)";
  if (detalle.includes("barbilla")) return "rotate(-24 450 330)";
  return "rotate(0 450 330)";
}

function svgFotograma(titulo: string, subtitulo: string, pose: string, etiquetas: string[]): string {
  const chips = etiquetas
    .map(
      (etiqueta, indice) =>
        `<g transform="translate(${40 + indice * 210}, 500)"><rect width="195" height="44" rx="22" fill="#ffffff" opacity="0.9"/><text x="97" y="29" text-anchor="middle" font-family="system-ui" font-size="15" font-weight="700" fill="#1e293b">${xml(etiqueta.slice(0, 26))}</text></g>`,
    )
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600" role="img" aria-label="Fotograma de la seña ${xml(titulo)}">
  <defs>
    <linearGradient id="fondo" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f7f5f0"/>
      <stop offset="100%" stop-color="#e7e2d8"/>
    </linearGradient>
    <linearGradient id="piel" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f6d5b8"/>
      <stop offset="100%" stop-color="#d9a77f"/>
    </linearGradient>
  </defs>
  <rect width="900" height="600" fill="url(#fondo)"/>
  <circle cx="740" cy="120" r="180" fill="#c2410c" opacity="0.08"/>
  <circle cx="120" cy="520" r="150" fill="#15803d" opacity="0.07"/>
  <text x="40" y="58" font-family="system-ui" font-size="18" font-weight="800" letter-spacing="3" fill="#c2410c">LEXIBRIDGE SIGN</text>
  <text x="40" y="112" font-family="system-ui" font-size="42" font-weight="900" fill="#1e293b">${xml(titulo)}</text>
  <text x="40" y="146" font-family="system-ui" font-size="18" fill="#475569">${xml(subtitulo)}</text>
  <g transform="${pose}">
    <rect x="392" y="300" width="116" height="230" rx="52" fill="url(#piel)" stroke="#b87d55" stroke-width="4"/>
    <ellipse cx="450" cy="275" rx="86" ry="94" fill="url(#piel)" stroke="#b87d55" stroke-width="4"/>
    <rect x="372" y="170" width="26" height="92" rx="13" fill="url(#piel)" stroke="#b87d55" stroke-width="3"/>
    <rect x="405" y="150" width="26" height="112" rx="13" fill="url(#piel)" stroke="#b87d55" stroke-width="3"/>
    <rect x="438" y="148" width="26" height="114" rx="13" fill="url(#piel)" stroke="#b87d55" stroke-width="3"/>
    <rect x="471" y="162" width="26" height="100" rx="13" fill="url(#piel)" stroke="#b87d55" stroke-width="3"/>
    <rect x="504" y="190" width="24" height="72" rx="12" fill="url(#piel)" stroke="#b87d55" stroke-width="3"/>
  </g>
  <rect x="40" y="470" width="820" height="94" rx="24" fill="#ffffff" opacity="0.55"/>
  ${chips}
</svg>`;
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const letra = /^letra-([A-Za-z])$/.exec(id);

  if (letra) {
    const caracter = letra[1].toLocaleUpperCase("es");
    return new Response(
      svgFotograma(`DARTOLOLOGÍA ${caracter}`, "Alfabeto dactilológico español", "rotate(0 450 330)", [
        `Letra ${caracter}`,
        "Dactilología",
        "LSE",
        "Sin signo registrado",
      ]),
      { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=86400" } },
    );
  }

  if (!/^\d+$/.test(id)) {
    return new Response("No encontrado", { status: 404 });
  }

  try {
    const signo = await getSignoPorId(Number(id));
    if (!signo) return new Response("No encontrado", { status: 404 });

    return new Response(
      svgFotograma(signo.glosa_lse, signo.palabra_clave, poseDe(signo), [
        signo.configuracion_manual,
        signo.ubicacion_espacial,
        signo.movimiento,
        signo.expresion_facial,
      ]),
      { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=3600" } },
    );
  } catch {
    return new Response("Error al generar el fotograma", { status: 500 });
  }
}
