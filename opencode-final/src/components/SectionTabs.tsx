"use client";

import { useRef, useState } from "react";

import { useSensorial } from "@/components/SensorialProvider";
import type { ModuloPrioritario } from "@/lib/types";

export interface SeccionTab {
  id: string;
  etiqueta: string;
  descripcion: string;
  icono: React.ComponentType<{ className?: string }>;
  contenido: React.ReactNode;
  modulo?: ModuloPrioritario;
}

interface SectionTabsProps {
  tabs: SeccionTab[];
  ariaLabel: string;
  idBase?: string;
}

export function SectionTabs({ tabs, ariaLabel, idBase = "seccion" }: SectionTabsProps) {
  const [activa, setActiva] = useState(tabs[0]?.id ?? "");
  const botones = useRef<Array<HTMLButtonElement | null>>([]);
  const { definirModulo, activarPulso } = useSensorial();

  const seleccionar = (id: string, modulo?: ModuloPrioritario) => {
    setActiva(id);
    if (modulo) definirModulo(modulo);
    activarPulso("voice");
  };

  const mover = (direccion: number) => {
    const indice = tabs.findIndex((tab) => tab.id === activa);
    if (indice < 0) return;
    const siguiente = (indice + direccion + tabs.length) % tabs.length;
    seleccionar(tabs[siguiente].id, tabs[siguiente].modulo);
    botones.current[siguiente]?.focus();
  };

  const tabActiva = tabs.find((tab) => tab.id === activa) ?? tabs[0];

  if (!tabActiva) return null;

  return (
    <div className="lexi-tabs" data-focus-block="true">
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="lexi-tabbar"
        onKeyDown={(evento) => {
          if (evento.key === "ArrowRight" || evento.key === "ArrowDown") {
            evento.preventDefault();
            mover(1);
          }
          if (evento.key === "ArrowLeft" || evento.key === "ArrowUp") {
            evento.preventDefault();
            mover(-1);
          }
          if (evento.key === "Home") {
            evento.preventDefault();
            seleccionar(tabs[0].id, tabs[0].modulo);
            botones.current[0]?.focus();
          }
          if (evento.key === "End") {
            evento.preventDefault();
            seleccionar(tabs[tabs.length - 1].id, tabs[tabs.length - 1].modulo);
            botones.current[tabs.length - 1]?.focus();
          }
        }}
      >
        {tabs.map((tab, indice) => {
          const seleccionada = tab.id === tabActiva.id;
          const Icono = tab.icono;
          return (
            <button
              key={tab.id}
              ref={(nodo) => {
                botones.current[indice] = nodo;
              }}
              id={`${idBase}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={seleccionada}
              aria-controls={`${idBase}-panel-${tab.id}`}
              aria-label={`Pestaña ${tab.etiqueta}: ${tab.descripcion}`}
              tabIndex={seleccionada ? 0 : -1}
              onClick={() => seleccionar(tab.id, tab.modulo)}
              className={`lexi-tab ${seleccionada ? "lexi-tab-active" : ""}`}
            >
              <span className="lexi-tab-icon"><Icono className="h-5 w-5" /></span>
              <span className="min-w-0 flex-1 text-left">
                <span className="block truncate text-sm font-black">{tab.etiqueta}</span>
                <span className="lexi-tab-desc block truncate">{tab.descripcion}</span>
              </span>
              <span aria-hidden="true" className="hidden text-[11px] font-black opacity-35 lg:block">
                {String(indice + 1).padStart(2, "0")}
              </span>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${idBase}-panel-${tabActiva.id}`}
        aria-labelledby={`${idBase}-tab-${tabActiva.id}`}
        tabIndex={0}
        className="lexi-tabpanel"
      >
        {tabActiva.contenido}
      </div>
    </div>
  );
}
