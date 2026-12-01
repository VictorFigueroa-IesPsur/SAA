"use client";

import { IconBridge, IconFocus, IconReset } from "@/components/Icons";
import type { PreferenciasAccesibilidad } from "@/lib/types";

interface AccessibilityToolbarProps {
  preferencias: PreferenciasAccesibilidad;
  onChange: (preferencias: PreferenciasAccesibilidad) => void;
}

export function AccessibilityToolbar({ preferencias, onChange }: AccessibilityToolbarProps) {
  const actualizar = (cambios: Partial<PreferenciasAccesibilidad>) => {
    onChange({ ...preferencias, ...cambios });
  };

  return (
    <div
      data-focus-block="true"
      className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md lexi-focus-ring"
      role="region"
      aria-label="Barra de accesibilidad universal"
    >
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5 text-indigo-900">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-800 text-white">
            <IconBridge className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <p className="text-sm font-extrabold tracking-tight">Accesibilidad universal</p>
            <p className="text-[11px] text-slate-500">WCAG 2.2 AAA · Lectura Fácil · LSE</p>
          </div>
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={preferencias.altoContraste}
            aria-label="Activar o desactivar alto contraste WCAG AAA"
            onClick={() => actualizar({ altoContraste: !preferencias.altoContraste })}
            className={`lexi-btn px-3 py-2 text-xs ${
              preferencias.altoContraste
                ? "bg-slate-950 text-white ring-2 ring-teal-400"
                : "lexi-btn-secondary"
            }`}
          >
            <span aria-hidden="true" className="h-4 w-4 rounded-full border-2 border-current bg-gradient-to-r from-black via-slate-500 to-white" />
            Alto contraste
          </button>

          <button
            type="button"
            aria-pressed={preferencias.dislexia}
            aria-label="Activar o desactivar espaciado para lectura fácil y dislexia"
            onClick={() => actualizar({ dislexia: !preferencias.dislexia })}
            className={`lexi-btn px-3 py-2 text-xs ${
              preferencias.dislexia ? "bg-teal-700 text-white ring-2 ring-teal-300" : "lexi-btn-secondary"
            }`}
          >
            <span aria-hidden="true" className="font-serif text-base leading-none tracking-widest">
              Aa
            </span>
            Lectura fácil
          </button>

          <button
            type="button"
            aria-pressed={preferencias.guiaLectura}
            aria-label="Activar o desactivar la guía de lectura y enfoque"
            onClick={() => actualizar({ guiaLectura: !preferencias.guiaLectura })}
            className={`lexi-btn px-3 py-2 text-xs ${
              preferencias.guiaLectura ? "bg-indigo-700 text-white ring-2 ring-teal-300" : "lexi-btn-secondary"
            }`}
          >
            <IconFocus className="h-4 w-4" />
            Guía de lectura
          </button>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
            <label htmlFor="lexi-font-scale" className="text-xs font-semibold text-slate-600">
              Texto
            </label>
            <input
              id="lexi-font-scale"
              type="range"
              min={90}
              max={140}
              step={10}
              value={Math.round(preferencias.escalaFuente * 100)}
              aria-valuetext={`${Math.round(preferencias.escalaFuente * 100)} por ciento`}
              onChange={(event) => actualizar({ escalaFuente: Number(event.target.value) / 100 })}
              className="h-1.5 w-24 cursor-pointer accent-teal-600"
            />
            <output htmlFor="lexi-font-scale" className="w-10 text-right text-xs font-bold tabular-nums text-slate-800">
              {Math.round(preferencias.escalaFuente * 100)}%
            </output>
          </div>

          <button
            type="button"
            aria-label="Restablecer todas las preferencias de accesibilidad"
            onClick={() =>
              onChange({ altoContraste: false, dislexia: false, escalaFuente: 1, guiaLectura: false })
            }
            className="lexi-btn-ghost px-2.5 py-2"
          >
            <IconReset className="h-4 w-4" />
            <span className="sr-only sm:not-sr-only">Restablecer</span>
          </button>
        </div>
      </div>
    </div>
  );
}
