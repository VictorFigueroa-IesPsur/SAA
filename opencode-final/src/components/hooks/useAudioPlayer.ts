"use client";

import { useCallback, useEffect, useRef, useState } from "react";

function partirTexto(texto: string, max = 180): string[] {
  const limpio = texto.replace(/\s+/g, " ").trim();
  if (!limpio) return [];
  const frases = limpio.match(/[^.!?;:]+[.!?;:]?|.+$/g) ?? [limpio];
  const trozos: string[] = [];
  let actual = "";
  for (const frase of frases.map((f) => f.trim()).filter(Boolean)) {
    if ((actual + " " + frase).trim().length <= max) {
      actual = (actual ? `${actual} ` : "") + frase;
    } else {
      if (actual) trozos.push(actual);
      if (frase.length <= max) {
        actual = frase;
      } else {
        for (let i = 0; i < frase.length; i += max) trozos.push(frase.slice(i, i + max).trim());
        actual = "";
      }
    }
  }
  if (actual) trozos.push(actual);
  return trozos;
}

async function obtenerVozEs(): Promise<SpeechSynthesisVoice | null> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const leer = () => window.speechSynthesis.getVoices();
  let voces = leer();
  if (voces.length === 0) {
    voces = await new Promise<SpeechSynthesisVoice[]>((resolve) => {
      let hecho = false;
      const fin = () => {
        if (hecho) return;
        const v = leer();
        if (v.length > 0) {
          hecho = true;
          window.speechSynthesis.removeEventListener("voiceschanged", fin);
          resolve(v);
        }
      };
      window.speechSynthesis.addEventListener("voiceschanged", fin);
      fin();
      setTimeout(() => {
        if (hecho) return;
        hecho = true;
        window.speechSynthesis.removeEventListener("voiceschanged", fin);
        resolve(leer());
      }, 1200);
    });
  }
  return (
    voces.find((v) => /es[-_]ES/i.test(v.lang)) ??
    voces.find((v) => /es/i.test(v.lang)) ??
    null
  );
}

export function useAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const colaRef = useRef<string[]>([]);
  const indiceRef = useRef(0);
  const modoRef = useRef<"ninguno" | "local" | "mp3">("ninguno");
  const alTerminarRef = useRef<(() => void) | undefined>(undefined);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [enPausa, setEnPausa] = useState(false);

  const detener = useCallback(() => {
    colaRef.current = [];
    indiceRef.current = 0;
    alTerminarRef.current = undefined;
    modoRef.current = "ninguno";
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.src = "";
    }
    audioRef.current = null;
    setReproduciendo(false);
    setEnPausa(false);
  }, []);

  useEffect(() => () => detener(), [detener]);

  const finalizar = useCallback(() => {
    setReproduciendo(false);
    setEnPausa(false);
    modoRef.current = "ninguno";
    const cb = alTerminarRef.current;
    alTerminarRef.current = undefined;
    cb?.();
  }, []);

  const reproducirMp3 = useCallback((texto: string, alTerminar?: () => void) => {
    detener();
    modoRef.current = "mp3";
    alTerminarRef.current = alTerminar;
    const audio = new Audio(`/api/tts?q=${encodeURIComponent(texto.slice(0, 500))}`);
    audioRef.current = audio;
    audio.onended = finalizar;
    audio.onerror = finalizar;
    setReproduciendo(true);
    setEnPausa(false);
    void audio.play().catch(finalizar);
  }, [detener, finalizar]);

  const reproducir = useCallback(async (texto: string, alTerminar?: () => void) => {
    const limpio = texto.replace(/\s+/g, " ").trim();
    if (!limpio || typeof window === "undefined") return;
    detener();
    alTerminarRef.current = alTerminar;

    const tieneLocal = "speechSynthesis" in window;
    if (tieneLocal) {
      const voz = await obtenerVozEs();
      const trozos = partirTexto(limpio, 180);
      colaRef.current = trozos;
      indiceRef.current = 0;
      modoRef.current = "local";
      setReproduciendo(true);
      setEnPausa(false);

      const hablarSiguiente = () => {
        if (modoRef.current !== "local") return;
        const i = indiceRef.current;
        if (i >= colaRef.current.length) {
          finalizar();
          return;
        }
        const utter = new SpeechSynthesisUtterance(colaRef.current[i]);
        utter.lang = voz?.lang ?? "es-ES";
        if (voz) utter.voice = voz;
        utter.rate = 1;
        utter.pitch = 1;
        utter.onend = () => {
          if (modoRef.current !== "local") return;
          indiceRef.current += 1;
          hablarSiguiente();
        };
        utter.onerror = () => {
          if (modoRef.current !== "local") return;
          // Fallback a MP3 si la síntesis local falla
          reproducirMp3(limpio, alTerminarRef.current);
        };
        window.speechSynthesis.speak(utter);
      };
      hablarSiguiente();
      return;
    }

    reproducirMp3(limpio, alTerminar);
  }, [detener, finalizar, reproducirMp3]);

  const pausar = useCallback(() => {
    if (modoRef.current === "local" && typeof window !== "undefined" && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setEnPausa(true);
    } else {
      const audio = audioRef.current;
      if (audio && !audio.paused) {
        audio.pause();
        setEnPausa(true);
      }
    }
  }, []);

  const reanudar = useCallback(() => {
    if (modoRef.current === "local" && typeof window !== "undefined") {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        setEnPausa(false);
        setReproduciendo(true);
      }
    } else {
      const audio = audioRef.current;
      if (audio && audio.paused && audio.src) {
        void audio.play().catch(() => undefined);
        setEnPausa(false);
        setReproduciendo(true);
      }
    }
  }, []);

  return { reproduciendo, enPausa, reproducir, pausar, reanudar, detener };
}