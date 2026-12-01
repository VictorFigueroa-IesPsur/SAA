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

type Pose = "frente" | "barbilla" | "pecho" | "lateral" | "neutro";

function poseDe(signo: Signo | null): Pose {
  const d = `${signo?.ubicacion_espacial ?? ""} ${signo?.configuracion_manual ?? ""} ${signo?.movimiento ?? ""}`.toLocaleLowerCase("es");
  if (d.includes("frente") || d.includes("sien")) return "frente";
  if (d.includes("barbilla") || d.includes("boca")) return "barbilla";
  if (d.includes("pecho") || d.includes("torso") || d.includes("cruzad")) return "pecho";
  if (d.includes("lateral")) return "lateral";
  return "neutro";
}

function mano(pose: Pose): string {
  const baseY = pose === "frente" ? 170 : pose === "barbilla" ? 210 : pose === "pecho" ? 290 : 240;
  const baseX = pose === "lateral" ? 540 : 450;
  const rot = pose === "pecho" ? -18 : pose === "frente" ? 10 : 0;
  return `
  <g transform="translate(${baseX} ${baseY}) rotate(${rot})">
    <ellipse cx="0" cy="90" rx="78" ry="34" fill="#000" opacity="0.18"/>
    <!-- antebrazo -->
    <path d="M-34 40 C-30 95 -20 150 -10 190 L60 190 C68 145 72 95 66 40 Z" fill="url(#piel)" stroke="#1f2937" stroke-width="4"/>
    <!-- palma -->
    <path d="M-62 30 C-72 -20 -45 -70 0 -78 C45 -70 72 -20 62 30 C52 62 28 74 0 74 C-28 74 -52 62 -62 30 Z" fill="url(#piel)" stroke="#1f2937" stroke-width="4"/>
    <!-- pulgar -->
    <path d="M-58 18 C-98 8 -112 -22 -92 -46 C-74 -64 -48 -52 -40 -24 L-30 12" fill="url(#piel)" stroke="#1f2937" stroke-width="4" stroke-linecap="round"/>
    <!-- dedos -->
    <path d="M-36 -20 L-46 -112 C-44 -126 -22 -128 -18 -112 L-10 -22" fill="url(#piel)" stroke="#1f2937" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-12 -28 L-14 -132 C-12 -148 12 -148 14 -132 L12 -28" fill="url(#piel)" stroke="#1f2937" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M12 -26 L22 -124 C24 -140 46 -136 46 -120 L34 -20" fill="url(#piel)" stroke="#1f2937" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M32 -12 L54 -96 C60 -110 78 -102 74 -88 L48 2" fill="url(#piel)" stroke="#1f2937" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- pliegues -->
    <path d="M-30 18 C-10 28 10 28 30 18" fill="none" stroke="#9a3412" stroke-opacity="0.35" stroke-width="3" stroke-linecap="round"/>
    <path d="M-24 -2 C-8 6 8 6 24 -2" fill="none" stroke="#9a3412" stroke-opacity="0.25" stroke-width="2.5" stroke-linecap="round"/>
  </g>`;
}

function cabeza(pose: Pose): string {
  const cy = pose === "frente" ? 210 : 230;
  return `
  <g>
    <circle cx="250" cy="${cy}" r="82" fill="url(#piel)" stroke="#1f2937" stroke-width="4"/>
    <path d="M175 ${cy - 12} C182 ${cy - 78} 218 ${cy - 95} 250 ${cy - 95} C282 ${cy - 95} 318 ${cy - 78} 325 ${cy - 12} C295 ${cy - 34} 205 ${cy - 34} 175 ${cy - 12} Z" fill="#111827"/>
    <circle cx="224" cy="${cy - 2}" r="7" fill="#111827"/>
    <circle cx="276" cy="${cy - 2}" r="7" fill="#111827"/>
    <path d="M224 ${cy + 28} C240 ${cy + 40} 260 ${cy + 40} 276 ${cy + 28}" fill="none" stroke="#111827" stroke-width="4" stroke-linecap="round"/>
    <path d="M250 ${cy - 95} L250 ${cy + 95}" stroke="#ffffff" stroke-opacity="0.08" stroke-width="2"/>
  </g>`;
}

function svgFotograma(titulo: string, subtitulo: string, signo: Signo | null, etiquetas: string[]): string {
  const pose = poseDe(signo);
  const chips = etiquetas
    .filter(Boolean)
    .slice(0, 4)
    .map((etiqueta, i) => {
      const w = 200;
      const x = 40 + i * 210;
      return `<g transform="translate(${x} 515)"><rect width="${w}" height="52" rx="16" fill="#111827"/><rect x="2" y="2" width="${w - 4}" height="48" rx="14" fill="#ffffff"/><text x="${w / 2}" y="32" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#111827">${xml(etiqueta.slice(0, 24))}</text></g>`;
    })
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 620" role="img" aria-label="Seña LSE: ${xml(titulo)}">
  <defs>
    <linearGradient id="fondo" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#e2e8f0"/>
    </linearGradient>
    <linearGradient id="piel" x1="0" y1="0" x2="0.3" y2="1">
      <stop offset="0%" stop-color="#fde3c8"/>
      <stop offset="100%" stop-color="#e0b088"/>
    </linearGradient>
  </defs>
  <rect width="900" height="620" fill="url(#fondo)"/>
  <rect x="24" y="24" width="852" height="572" rx="28" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>

  <rect x="24" y="24" width="852" height="110" rx="28" fill="#0f766e"/>
  <rect x="24" y="100" width="852" height="34" fill="#0f766e"/>
  <text x="52" y="68" font-family="Arial, sans-serif" font-size="16" font-weight="800" letter-spacing="3" fill="#ccfbf1">LEXIBRIDGE SIGN · LSE</text>
  <text x="52" y="104" font-family="Arial, sans-serif" font-size="40" font-weight="900" fill="#ffffff">${xml(titulo)}</text>
  <text x="848" y="72" text-anchor="end" font-family="Arial, sans-serif" font-size="16" font-weight="700" fill="#fef3c7">${xml(subtitulo.slice(0, 40))}</text>

  <rect x="52" y="160" width="796" height="330" rx="24" fill="#f8fafc" stroke="#dbe4ee" stroke-width="2"/>
  <g opacity="0.08" stroke="#0f766e" stroke-width="2">
    ${Array.from({ length: 12 }, (_, i) => `<line x1="${52 + i * 72}" y1="160" x2="${52 + i * 72}" y2="490"/>`).join("")}
    ${Array.from({ length: 5 }, (_, i) => `<line x1="52" y1="${160 + i * 82}" x2="848" y2="${160 + i * 82}"/>`).join("")}
  </g>

  ${cabeza(pose)}
  <path d="M185 360 C185 310 210 290 250 290 C290 290 315 310 315 360 L325 490 L175 490 Z" fill="#1e293b" stroke="#0f172a" stroke-width="4"/>
  ${mano(pose)}

  <g transform="translate(640 170)">
    <rect width="190" height="116" rx="18" fill="#111827"/>
    <text x="95" y="34" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" font-weight="800" fill="#facc15">CÓMO LEER LA SEÑA</text>
    <text x="18" y="60" font-family="Arial, sans-serif" font-size="12" fill="#ffffff">• Mano: forma y posición</text>
    <text x="18" y="80" font-family="Arial, sans-serif" font-size="12" fill="#ffffff">• Lugar: dónde se hace</text>
    <text x="18" y="100" font-family="Arial, sans-serif" font-size="12" fill="#ffffff">• Movimiento y expresión</text>
  </g>

  ${chips}
</svg>`;
}

function svgDactilologia(letra: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 620" role="img" aria-label="Dactilología letra ${xml(letra)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff7ed"/><stop offset="100%" stop-color="#ffedd5"/></linearGradient>
    <linearGradient id="piel" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0%" stop-color="#fde3c8"/><stop offset="100%" stop-color="#e0b088"/></linearGradient>
  </defs>
  <rect width="900" height="620" fill="url(#bg)"/>
  <rect x="24" y="24" width="852" height="572" rx="28" fill="#ffffff" stroke="#fdba74" stroke-width="3"/>
  <rect x="24" y="24" width="852" height="110" rx="28" fill="#9a3412"/>
  <rect x="24" y="100" width="852" height="34" fill="#9a3412"/>
  <text x="52" y="68" font-family="Arial, sans-serif" font-size="16" font-weight="800" letter-spacing="3" fill="#ffedd5">DACTILOLOGÍA LSE</text>
  <text x="52" y="104" font-family="Arial, sans-serif" font-size="42" font-weight="900" fill="#ffffff">Letra ${xml(letra)}</text>
  <text x="700" y="290" text-anchor="middle" font-family="Arial, sans-serif" font-size="220" font-weight="900" fill="#9a3412" opacity="0.12">${xml(letra)}</text>
  <g transform="translate(300 250)">
    <path d="M-34 40 C-30 95 -20 150 -10 190 L60 190 C68 145 72 95 66 40 Z" fill="url(#piel)" stroke="#1f2937" stroke-width="4"/>
    <path d="M-62 30 C-72 -20 -45 -70 0 -78 C45 -70 72 -20 62 30 C52 62 28 74 0 74 C-28 74 -52 62 -62 30 Z" fill="url(#piel)" stroke="#1f2937" stroke-width="4"/>
    <path d="M-58 18 C-98 8 -112 -22 -92 -46 C-74 -64 -48 -52 -40 -24 L-30 12" fill="url(#piel)" stroke="#1f2937" stroke-width="4"/>
    <path d="M-36 -20 L-46 -112 C-44 -126 -22 -128 -18 -112 L-10 -22" fill="url(#piel)" stroke="#1f2937" stroke-width="4"/>
    <path d="M-12 -28 L-14 -132 C-12 -148 12 -148 14 -132 L12 -28" fill="url(#piel)" stroke="#1f2937" stroke-width="4"/>
    <path d="M12 -26 L22 -124 C24 -140 46 -136 46 -120 L34 -20" fill="url(#piel)" stroke="#1f2937" stroke-width="4"/>
    <path d="M32 -12 L54 -96 C60 -110 78 -102 74 -88 L48 2" fill="url(#piel)" stroke="#1f2937" stroke-width="4"/>
  </g>
  <text x="450" y="560" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#7c2d12">Representación de apoyo para deletreo manual</text>
</svg>`;
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const letra = /^letra-([A-Za-z])$/.exec(id);

  if (letra) {
    const caracter = letra[1].toLocaleUpperCase("es");
    return new Response(svgDactilologia(caracter), {
      headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=86400" },
    });
  }

  if (!/^\d+$/.test(id)) {
    return new Response("No encontrado", { status: 404 });
  }

  try {
    const signo = await getSignoPorId(Number(id));
    if (!signo) return new Response("No encontrado", { status: 404 });

    return new Response(
      svgFotograma(signo.glosa_lse, signo.palabra_clave, signo, [
        signo.configuracion_manual,
        signo.ubicacion_espacial,
        signo.movimiento,
        signo.expresion_facial,
      ]),
      { headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } },
    );
  } catch {
    return new Response("Error al generar el fotograma", { status: 500 });
  }
}