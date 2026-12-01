"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [enPausa, setEnPausa] = useState(false);
  const alTerminarRef = useRef<(() => void) | undefined>(undefined);

  const detener = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.src = "";
    }
    audioRef.current = null;
    alTerminarRef.current = undefined;
    setReproduciendo(false);
    setEnPausa(false);
  }, []);

  useEffect(() => () => detener(), [detener]);

  const reproducir = useCallback((texto: string, alTerminar?: () => void) => {
    const limpio = texto.trim().slice(0, 800);
    if (!limpio || typeof window === "undefined") return;
    detener();
    const audio = new Audio(`/api/tts?q=${encodeURIComponent(limpio)}`);
    audioRef.current = audio;
    alTerminarRef.current = alTerminar;
    audio.onended = () => {
      setReproduciendo(false);
      setEnPausa(false);
      const cb = alTerminarRef.current;
      alTerminarRef.current = undefined;
      cb?.();
    };
    audio.onerror = () => {
      setReproduciendo(false);
      setEnPausa(false);
      alTerminarRef.current = undefined;
    };
    setReproduciendo(true);
    setEnPausa(false);
    void audio.play().catch(() => {
      setReproduciendo(false);
      setEnPausa(false);
      alTerminarRef.current = undefined;
    });
  }, [detener]);

  const pausar = useCallback(() => {
    const audio = audioRef.current;
    if (audio && !audio.paused) {
      audio.pause();
      setEnPausa(true);
    }
  }, []);

  const reanudar = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.paused && audio.src) {
      void audio.play().catch(() => undefined);
      setEnPausa(false);
      setReproduciendo(true);
    }
  }, []);

  return { reproduciendo, enPausa, reproducir, pausar, reanudar, detener };
}