"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface AlternativaReconocimiento {
  transcript: string;
}

interface ResultadoReconocimiento {
  0: AlternativaReconocimiento;
  isFinal: boolean;
}

interface EventoResultado {
  resultIndex: number;
  results: ArrayLike<ResultadoReconocimiento>;
}

interface EventoErrorReconocimiento {
  error: string;
}

interface ReconocimientoVoz {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((evento: EventoResultado) => void) | null;
  onerror: ((evento: EventoErrorReconocimiento) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

type ConstructorReconocimiento = new () => ReconocimientoVoz;

export function useSpeechRecognition() {
  const [soportado, setSoportado] = useState(false);
  const [escuchando, setEscuchando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reconocimientoRef = useRef<ReconocimientoVoz | null>(null);

  useEffect(() => {
    const ventana = window as unknown as {
      SpeechRecognition?: ConstructorReconocimiento;
      webkitSpeechRecognition?: ConstructorReconocimiento;
    };
    setSoportado(Boolean(ventana.SpeechRecognition ?? ventana.webkitSpeechRecognition));
    return () => {
      try {
        reconocimientoRef.current?.stop();
      } catch {
        // El navegador ya ha liberado el reconocimiento.
      }
    };
  }, []);

  const iniciar = useCallback(
    (alTranscribir: (texto: string, final: boolean) => void) => {
      if (typeof window === "undefined") return false;
      const ventana = window as unknown as {
        SpeechRecognition?: ConstructorReconocimiento;
        webkitSpeechRecognition?: ConstructorReconocimiento;
      };
      const Constructor = ventana.SpeechRecognition ?? ventana.webkitSpeechRecognition;
      if (!Constructor) return false;

      try {
        reconocimientoRef.current?.stop();
        const reconocimiento = new Constructor();
        reconocimiento.lang = "es-ES";
        reconocimiento.continuous = true;
        reconocimiento.interimResults = true;
        reconocimiento.onresult = (evento) => {
          for (let index = evento.resultIndex; index < evento.results.length; index += 1) {
            const resultado = evento.results[index];
            alTranscribir(resultado[0].transcript, resultado.isFinal);
          }
        };
        reconocimiento.onerror = (evento) => {
          setError(evento.error);
          setEscuchando(false);
        };
        reconocimiento.onend = () => setEscuchando(false);
        reconocimientoRef.current = reconocimiento;
        setError(null);
        reconocimiento.start();
        setEscuchando(true);
        return true;
      } catch {
        setError("No se pudo iniciar el micrófono");
        setEscuchando(false);
        return false;
      }
    },
    [],
  );

  const detener = useCallback(() => {
    try {
      reconocimientoRef.current?.stop();
    } catch {
      // Ya detenido.
    }
    setEscuchando(false);
  }, []);

  return { soportado, escuchando, error, iniciar, detener };
}
