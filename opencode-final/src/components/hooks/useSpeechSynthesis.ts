"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useSpeechSynthesis() {
  const [soportado, setSoportado] = useState(false);
  const [hablando, setHablando] = useState(false);
  const [enPausa, setEnPausa] = useState(false);
  const utteranciaRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    setSoportado(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const detener = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    utteranciaRef.current = null;
    setHablando(false);
    setEnPausa(false);
  }, []);

  const hablar = useCallback(
    (texto: string, velocidad = 1, alTerminar?: () => void) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window) || !texto.trim()) return;
      window.speechSynthesis.cancel();
      const utterancia = new SpeechSynthesisUtterance(texto);
      utterancia.lang = "es-ES";
      utterancia.rate = velocidad;
      utterancia.pitch = 1;
      utterancia.onend = () => {
        utteranciaRef.current = null;
        setHablando(false);
        setEnPausa(false);
        alTerminar?.();
      };
      utterancia.onerror = () => {
        utteranciaRef.current = null;
        setHablando(false);
        setEnPausa(false);
      };
      utteranciaRef.current = utterancia;
      setHablando(true);
      setEnPausa(false);
      window.speechSynthesis.speak(utterancia);
    },
    [],
  );

  const pausar = useCallback(() => {
    if (hablando && typeof window !== "undefined" && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setEnPausa(true);
    }
  }, [hablando]);

  const reanudar = useCallback(() => {
    if (enPausa && typeof window !== "undefined" && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setEnPausa(false);
    }
  }, [enPausa]);

  return { soportado, hablando, enPausa, hablar, pausar, reanudar, detener };
}
