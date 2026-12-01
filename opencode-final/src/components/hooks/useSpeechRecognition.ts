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
  const activoRef = useRef(false);
  const reiniciosRef = useRef(0);

  useEffect(() => {
    const ventana = window as unknown as {
      SpeechRecognition?: ConstructorReconocimiento;
      webkitSpeechRecognition?: ConstructorReconocimiento;
    };
    setSoportado(Boolean(ventana.SpeechRecognition ?? ventana.webkitSpeechRecognition));
    return () => {
      activoRef.current = false;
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

      const arrancar = () => {
        const reconocimiento = new Constructor();
        reconocimiento.lang = "es-ES";
        reconocimiento.continuous = true;
        reconocimiento.interimResults = true;
        reconocimiento.onresult = (evento) => {
          reiniciosRef.current = 0;
          for (let index = evento.resultIndex; index < evento.results.length; index += 1) {
            const resultado = evento.results[index];
            alTranscribir(resultado[0].transcript, resultado.isFinal);
          }
        };
        reconocimiento.onerror = (evento) => {
          if (evento.error === "aborted" || evento.error === "no-speech") return;
          setError(evento.error);
          if (evento.error === "not-allowed" || evento.error === "service-not-allowed") {
            activoRef.current = false;
            setEscuchando(false);
          }
        };
        reconocimiento.onend = () => {
          if (!activoRef.current) {
            setEscuchando(false);
            return;
          }
          if (reiniciosRef.current > 8) {
            activoRef.current = false;
            setEscuchando(false);
            setError("El micrófono se detuvo. Pulsa Transcribir para continuar.");
            return;
          }
          reiniciosRef.current += 1;
          try {
            reconocimientoRef.current = null;
            arrancar();
          } catch {
            activoRef.current = false;
            setEscuchando(false);
          }
        };
        reconocimientoRef.current = reconocimiento;
        reconocimiento.start();
      };

      try {
        activoRef.current = false;
        reconocimientoRef.current?.stop();
        activoRef.current = true;
        reiniciosRef.current = 0;
        setError(null);
        arrancar();
        setEscuchando(true);
        return true;
      } catch {
        activoRef.current = false;
        setError("No se pudo iniciar el micrófono");
        setEscuchando(false);
        return false;
      }
    },
    [],
  );

  const detener = useCallback(() => {
    activoRef.current = false;
    reiniciosRef.current = 0;
    try {
      reconocimientoRef.current?.stop();
    } catch {
      // Ya detenido.
    }
    reconocimientoRef.current = null;
    setEscuchando(false);
  }, []);

  return { soportado, escuchando, error, iniciar, detener };
}
