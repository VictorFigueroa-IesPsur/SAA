"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

import type { EstadoSensorial, ModuloPrioritario, PerfilSensorial, PulsoVisual } from "@/lib/types";

const ESTADO_DEFAULT: EstadoSensorial = {
  perfil: "calma",
  escalaFuente: 1,
  guiaLectura: false,
  reglaLectura: false,
  moduloPrioritario: "multimodal",
  pulso: "none",
  rolActivo: null,
  usuarioActivoNombre: null,
};

interface SensorialContextValue extends EstadoSensorial {
  cambiarPerfil: (perfil: PerfilSensorial) => void;
  cambiarEscala: (escala: number) => void;
  alternarGuia: () => void;
  alternarRegla: () => void;
  definirModulo: (modulo: ModuloPrioritario) => void;
  activarPulso: (pulso: PulsoVisual) => void;
  definirUsuario: (rol: EstadoSensorial["rolActivo"], nombre: string | null) => void;
  restablecer: () => void;
}

const SensorialContext = createContext<SensorialContextValue | null>(null);

export function SensorialProvider({ children }: { children: React.ReactNode }) {
  const [estado, setEstado] = useState<EstadoSensorial>(ESTADO_DEFAULT);
  const [listo, setListo] = useState(false);
  const temporizadorPulso = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const guardado = window.localStorage.getItem("lexibridge:sensorial");
      if (guardado) {
        const parseado: unknown = JSON.parse(guardado);
        if (parseado && typeof parseado === "object") {
          const parcial = parseado as Partial<EstadoSensorial>;
          // El rol ya no se confía desde localStorage; se hidrata desde la sesión.
          setEstado({ ...ESTADO_DEFAULT, ...parcial, rolActivo: null, usuarioActivoNombre: null, pulso: "none" });
        }
      }
    } catch {
      // Preferencias en memoria si localStorage está bloqueado.
    }
    fetch("/api/auth/me")
      .then(async (r) => {
        const data = await r.json().catch(() => ({}));
        const usuario = data?.data?.usuario;
        if (r.ok && usuario?.rol) {
          setEstado((actual) => ({
            ...actual,
            rolActivo: usuario.rol,
            usuarioActivoNombre: usuario.nombre ?? null,
            perfil: usuario.perfil_accesibilidad === "visual" ? "alto-contraste" : usuario.perfil_accesibilidad === "cognitiva" ? "dislexia-focus" : actual.perfil,
            escalaFuente: typeof usuario.escala_fuente === "number" ? Math.min(1.4, Math.max(0.9, usuario.escala_fuente / 100)) : actual.escalaFuente,
          }));
        }
      })
      .catch(() => {})
      .finally(() => setListo(true));
  }, []);

  useEffect(() => {
    if (!listo) return;
    const raiz = document.documentElement;
    const altoContraste = estado.perfil === "alto-contraste";
    const dislexia = estado.perfil === "dislexia-focus";

    raiz.dataset.profile = estado.perfil;
    raiz.dataset.contrast = altoContraste ? "high" : "normal";
    raiz.dataset.dyslexic = dislexia ? "true" : "false";
    raiz.dataset.focusMode = estado.guiaLectura ? "true" : "false";
    raiz.dataset.ruler = estado.reglaLectura ? "true" : "false";
    raiz.dataset.modulo = estado.moduloPrioritario;
    raiz.dataset.pulse = estado.pulso;
    raiz.style.setProperty("--lexi-font-scale", String(estado.escalaFuente));
    raiz.style.setProperty("--lexi-line-height", dislexia ? "2.05" : "1.7");
    raiz.style.setProperty("--lexi-letter-spacing", dislexia ? "0.06em" : "0.01em");
    raiz.style.setProperty("--lexi-word-spacing", dislexia ? "0.18em" : "0.04em");

    window.localStorage.setItem("lexibridge:sensorial", JSON.stringify({ ...estado, pulso: "none" }));
  }, [estado, listo]);

  const activarPulso = useCallback((pulso: PulsoVisual) => {
    if (temporizadorPulso.current) clearTimeout(temporizadorPulso.current);
    setEstado((actual) => ({ ...actual, pulso }));
    temporizadorPulso.current = setTimeout(() => {
      setEstado((actual) => ({ ...actual, pulso: "none" }));
    }, 1600);
  }, []);

  const valor: SensorialContextValue = {
    ...estado,
    cambiarPerfil: (perfil) => {
      setEstado((actual) => ({
        ...actual,
        perfil,
        escalaFuente:
          perfil === "alto-contraste"
            ? Math.max(actual.escalaFuente, 1.1)
            : perfil === "lectura-facil"
              ? Math.min(actual.escalaFuente, 1.05)
              : actual.escalaFuente,
        reglaLectura: perfil === "dislexia-focus",
      }));
      activarPulso("success");
    },
    cambiarEscala: (escala) => setEstado((actual) => ({ ...actual, escalaFuente: Math.min(1.4, Math.max(0.9, escala)) })),
    alternarGuia: () => setEstado((actual) => ({ ...actual, guiaLectura: !actual.guiaLectura })),
    alternarRegla: () => setEstado((actual) => ({ ...actual, reglaLectura: !actual.reglaLectura })),
    definirModulo: (modulo) => setEstado((actual) => ({ ...actual, moduloPrioritario: modulo })),
    activarPulso,
    definirUsuario: (rol, nombre) => setEstado((actual) => ({ ...actual, rolActivo: rol, usuarioActivoNombre: nombre })),
    restablecer: () => setEstado(ESTADO_DEFAULT),
  };

  return <SensorialContext.Provider value={valor}>{children}</SensorialContext.Provider>;
}

export function useSensorial(): SensorialContextValue {
  const contexto = useContext(SensorialContext);
  if (!contexto) throw new Error("useSensorial debe usarse dentro de SensorialProvider");
  return contexto;
}
