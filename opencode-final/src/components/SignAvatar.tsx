"use client";

import type { Signo } from "@/lib/types";

interface SignAvatarProps {
  glosa: string;
  signo: Signo | null;
  activo: boolean;
}

type Pose = "frente" | "barbilla" | "pecho" | "cruzado" | "neutro";

function poseFromSigno(signo: Signo | null): Pose {
  const detalle = `${signo?.ubicacion_espacial ?? ""} ${signo?.configuracion_manual ?? ""} ${signo?.movimiento ?? ""}`.toLocaleLowerCase("es");
  if (detalle.includes("cruzados")) return "cruzado";
  if (detalle.includes("barbilla")) return "barbilla";
  if (detalle.includes("sien") || detalle.includes("frente")) return "frente";
  if (detalle.includes("pecho") || detalle.includes("torso")) return "pecho";
  return "neutro";
}

const POSES: Record<Pose, { derecha: string; izquierda: string }> = {
  frente: { derecha: "rotate(-58 206 150)", izquierda: "rotate(12 94 150)" },
  barbilla: { derecha: "rotate(-42 206 150)", izquierda: "rotate(8 94 150)" },
  pecho: { derecha: "rotate(34 206 150)", izquierda: "rotate(-34 94 150)" },
  cruzado: { derecha: "rotate(62 206 150)", izquierda: "rotate(-62 94 150)" },
  neutro: { derecha: "rotate(16 206 150)", izquierda: "rotate(-16 94 150)" },
};

export function SignAvatar({ glosa, signo, activo }: SignAvatarProps) {
  const pose = POSES[poseFromSigno(signo)];
  const sonriente = (signo?.expresion_facial ?? "").toLocaleLowerCase("es").includes("sonrisa");
  const concentrado = (signo?.expresion_facial ?? "").toLocaleLowerCase("es").includes("concentr");

  return (
    <svg
      role="img"
      aria-label={`Avatar articulado signando ${glosa}${signo ? `: ${signo.configuracion_manual}` : ""}`}
      viewBox="0 0 300 320"
      className="mx-auto h-full max-h-[340px] w-full max-w-[300px]"
    >
      <defs>
        <linearGradient id="lexi-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#ccfbf1" />
        </linearGradient>
        <linearGradient id="lexi-shirt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e40af" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
      </defs>

      <ellipse cx="150" cy="302" rx="86" ry="10" fill="#0f172a" opacity="0.12" />
      <path d="M104 262h92l14 40H90l14-40Z" fill="url(#lexi-shirt)" stroke="#1e3a8a" strokeWidth="3" />
      <path d="M150 176c-34 0-58 20-66 62l-8 34h148l-8-34c-8-42-32-62-66-62Z" fill="url(#lexi-shirt)" stroke="#1e3a8a" strokeWidth="3" />

      <g className={activo ? "lexi-sign-active" : ""} style={{ transition: "transform 500ms ease" }}>
        <g transform={pose.izquierda}>
          <path d="M96 196 58 224 34 194" fill="none" stroke="#0f766e" strokeWidth="15" strokeLinecap="round" />
          <circle cx="31" cy="190" r="13" fill="url(#lexi-body)" stroke="#0f766e" strokeWidth="3" />
        </g>
        <g transform={pose.derecha}>
          <path d="M204 196 242 224 266 194" fill="none" stroke="#0f766e" strokeWidth="15" strokeLinecap="round" />
          <circle cx="269" cy="190" r="13" fill="url(#lexi-body)" stroke="#0f766e" strokeWidth="3" />
        </g>
      </g>

      <rect x="138" y="156" width="24" height="28" rx="10" fill="#fcd9b6" stroke="#0f766e" strokeWidth="2" />
      <circle cx="150" cy="98" r="64" fill="url(#lexi-body)" stroke="#1e3a8a" strokeWidth="4" />
      <path d="M88 88c4-40 30-54 62-54s58 14 62 54c-18-16-38-22-62-22s-44 6-62 22Z" fill="#1e293b" />
      <circle cx="128" cy="98" r="5" fill="#0f172a" />
      <circle cx="172" cy="98" r="5" fill="#0f172a" />
      {concentrado ? (
        <path d="M136 126h28" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
      ) : sonriente ? (
        <path d="M132 122q18 18 36 0" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
      ) : (
        <path d="M134 125q16 8 32 0" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
      )}
      <circle cx="111" cy="113" r="7" fill="#fbbf24" opacity="0.55" />
      <circle cx="189" cy="113" r="7" fill="#fbbf24" opacity="0.55" />

      <g>
        <rect x="14" y="18" width="116" height="34" rx="17" fill="#0f766e" opacity="0.14" />
        <text x="72" y="40" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f766e">
          {glosa.length > 17 ? `${glosa.slice(0, 16)}…` : glosa}
        </text>
      </g>
    </svg>
  );
}
