"use client";

import { useState } from "react";

import { useSensorial } from "@/components/SensorialProvider";
import { IconAlert, IconBrain, IconBridge, IconEye, IconFocus, IconHands, IconReset } from "@/components/Icons";
import type { PerfilSensorial } from "@/lib/types";

const PERFILES: Array<{
  id: PerfilSensorial;
  nombre: string;
  detalle: string;
  icono: typeof IconEye;
  clase: string;
}> = [
  { id: "calma", nombre: "Lectura Calma", detalle: "Papel cálido, antifatiga", icono: IconEye, clase: "bg-[#c2410c] text-white" },
  { id: "alto-contraste", nombre: "Baja Visión", detalle: "Alto contraste AAA", icono: IconAlert, clase: "bg-[#facc15] text-black" },
  { id: "dislexia-focus", nombre: "Dislexia / TDAH", detalle: "Espaciado de letras y regla", icono: IconFocus, clase: "bg-[#15803d] text-white" },
  { id: "lectura-facil", nombre: "Lectura Fácil", detalle: "Simplifica y separa ideas", icono: IconBrain, clase: "bg-emerald-700 text-white" },
  { id: "alerta-visual", nombre: "Alerta Visual Sorda", detalle: "Pulsos háptico-visuales", icono: IconHands, clase: "bg-violet-700 text-white" },
];

export function AccessibilityToolbar() {
  const sensorial = useSensorial();
  const [abierto, setAbierto] = useState(false);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2" role="region" aria-label="Perfil sensorial activo">
      {abierto && (
        <div data-focus-block="true" className="lexi-card w-[min(92vw,22rem)] p-4 shadow-lift">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Perfil sensorial activo</p>
              <p className="text-sm font-extrabold">Aula Sensorial Adaptativa</p>
            </div>
            <button
              type="button"
              aria-label="Cerrar selector de perfil sensorial"
              onClick={() => setAbierto(false)}
              className="lexi-btn-ghost px-2"
            >
              ✕
            </button>
          </div>

          <div className="grid gap-2" role="group" aria-label="Seleccionar perfil sensorial">
            {PERFILES.map((perfil) => {
              const activo = sensorial.perfil === perfil.id;
              return (
                <button
                  key={perfil.id}
                  type="button"
                  aria-pressed={activo}
                  aria-label={`Activar perfil ${perfil.nombre}: ${perfil.detalle}`}
                  onClick={() => {
                    sensorial.cambiarPerfil(perfil.id);
                    if (perfil.id === "alerta-visual") sensorial.activarPulso("sign");
                  }}
                  className={`flex min-h-12 w-full items-center gap-3 rounded-2xl border px-3 py-2 text-left transition ${
                    activo ? "border-orange-500 ring-4 ring-orange-500/25" : "border-slate-200"
                  }`}
                >
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${perfil.clase}`}>
                    <perfil.icono className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold">{perfil.nombre}</span>
                    <span className="block text-[11px] text-slate-500">{perfil.detalle}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 space-y-3 border-t pt-4" style={{ borderColor: "var(--border-subtle)" }}>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="sensorial-escala" className="text-xs font-bold">Tamaño de texto</label>
              <output htmlFor="sensorial-escala" className="text-xs font-black tabular-nums">
                {Math.round(sensorial.escalaFuente * 100)}%
              </output>
            </div>
            <input
              id="sensorial-escala"
              type="range"
              min={90}
              max={140}
              step={10}
              value={Math.round(sensorial.escalaFuente * 100)}
              aria-valuetext={`${Math.round(sensorial.escalaFuente * 100)} por ciento`}
              onChange={(event) => sensorial.cambiarEscala(Number(event.target.value) / 100)}
              className="w-full accent-orange-700"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-label="Activar o desactivar la regla de lectura magnética"
                aria-pressed={sensorial.reglaLectura}
                onClick={sensorial.alternarRegla}
                className={`lexi-btn px-2 text-xs ${sensorial.reglaLectura ? "bg-teal-700 text-white" : "lexi-btn-secondary"}`}
              >
                Regla mágica
              </button>
              <button
                type="button"
                aria-label="Activar o desactivar el modo enfoque"
                aria-pressed={sensorial.guiaLectura}
                onClick={sensorial.alternarGuia}
                className={`lexi-btn px-2 text-xs ${sensorial.guiaLectura ? "bg-orange-700 text-white" : "lexi-btn-secondary"}`}
              >
                Modo enfoque
              </button>
            </div>
            <button
              type="button"
              aria-label="Restablecer todos los ajustes sensoriales"
              onClick={sensorial.restablecer}
              className="lexi-btn-secondary w-full text-xs"
            >
              <IconReset className="h-4 w-4" />
              Restablecer ajustes
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        aria-label={abierto ? "Cerrar panel de perfil sensorial" : "Abrir panel de perfil sensorial"}
        aria-expanded={abierto}
        onClick={() => setAbierto((actual) => !actual)}
        className="flex min-h-14 items-center gap-2 rounded-full bg-indigo-900 px-4 py-3 text-sm font-bold text-white shadow-lift ring-4 ring-teal-300/40"
      >
        <IconBridge className="h-5 w-5" />
        <span className="hidden sm:inline">Perfil sensorial</span>
        <span aria-hidden="true">{abierto ? "▾" : "▴"}</span>
      </button>
    </div>
  );
}
