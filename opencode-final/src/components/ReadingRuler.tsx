"use client";

import { useEffect, useState } from "react";

import { useSensorial } from "@/components/SensorialProvider";

export function ReadingRuler() {
  const { reglaLectura } = useSensorial();
  const [y, setY] = useState<number | null>(null);

  useEffect(() => {
    if (!reglaLectura) return;
    const mover = (evento: PointerEvent) => setY(evento.clientY);
    window.addEventListener("pointermove", mover, { passive: true });
    window.addEventListener("pointerdown", mover, { passive: true });
    return () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerdown", mover);
    };
  }, [reglaLectura]);

  if (!reglaLectura || y === null) return null;

  return (
    <div
      aria-hidden="true"
      className="lexi-reading-ruler"
      style={{ top: `${Math.max(0, y - 26)}px` }}
    />
  );
}
