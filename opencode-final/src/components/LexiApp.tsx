"use client";

import { useEffect, useState } from "react";

import { AccessibilityToolbar } from "@/components/AccessibilityToolbar";
import { AdaptationStudio } from "@/components/AdaptationStudio";
import { B2BHeaderStats } from "@/components/B2BHeaderStats";
import { CenterLibrary } from "@/components/CenterLibrary";
import { IconBridge } from "@/components/Icons";
import { useSpeechSynthesis } from "@/components/hooks/useSpeechSynthesis";
import {
  centroPorId,
  fetchMateriales,
  fetchSesiones,
  fetchSignos,
  recalcularKpis,
  removeMaterial,
  saveSesion,
  saveSigno,
} from "@/lib/api";
import { EXAMPLE_DRAFTS } from "@/lib/lexi";
import type {
  AdaptacionDraft,
  Centro,
  KpisCentro,
  Material,
  ModuloSesion,
  PreferenciasAccesibilidad,
  Sesion,
  Signo,
  Usuario,
} from "@/lib/types";

interface LexiAppProps {
  centros: Centro[];
  usuarios: Usuario[];
  materialesIniciales: Material[];
  signosIniciales: Signo[];
  sesionesIniciales: Sesion[];
  kpisIniciales: KpisCentro;
}

const PREFERENCIAS_DEFAULT: PreferenciasAccesibilidad = {
  altoContraste: false,
  dislexia: false,
  escalaFuente: 1,
  guiaLectura: false,
};

export function LexiApp({
  centros,
  usuarios,
  materialesIniciales,
  signosIniciales,
  sesionesIniciales,
  kpisIniciales,
}: LexiAppProps) {
  const centroInicial = centros[0]?.id ?? 0;
  const [centroId, setCentroId] = useState(centroInicial);
  const [preferencias, setPreferencias] = useState<PreferenciasAccesibilidad>(PREFERENCIAS_DEFAULT);
  const [preferenciasListas, setPreferenciasListas] = useState(false);
  const [materiales, setMateriales] = useState<Material[]>(materialesIniciales);
  const [signos, setSignos] = useState<Signo[]>(signosIniciales);
  const [sesiones, setSesiones] = useState<Sesion[]>(sesionesIniciales);
  const [kpis, setKpis] = useState<KpisCentro>(kpisIniciales);
  const [draft, setDraft] = useState<AdaptacionDraft>(EXAMPLE_DRAFTS[0].draft);
  const [transcripcion, setTranscripcion] = useState("");
  const [autorId, setAutorId] = useState(() => primerDocente(usuarios, centroInicial));
  const [avisoGlobal, setAvisoGlobal] = useState("");
  const voz = useSpeechSynthesis();

  useEffect(() => {
    try {
      const guardado = window.localStorage.getItem("lexibridge:preferencias");
      if (guardado) {
        const parseado: unknown = JSON.parse(guardado);
        if (parseado && typeof parseado === "object") {
          setPreferencias({ ...PREFERENCIAS_DEFAULT, ...(parseado as Partial<PreferenciasAccesibilidad>) });
        }
      }
      const centroGuardado = Number(window.localStorage.getItem("lexibridge:centro"));
      if (centroGuardado > 0 && centros.some((centro) => centro.id === centroGuardado)) {
        setCentroId(centroGuardado);
      }
    } catch {
      // localStorage puede estar bloqueado; los ajustes siguen funcionando en memoria.
    }
    setPreferenciasListas(true);
  }, [centros]);

  useEffect(() => {
    if (!preferenciasListas) return;
    const raiz = document.documentElement;
    raiz.dataset.contrast = preferencias.altoContraste ? "high" : "normal";
    raiz.dataset.dyslexic = preferencias.dislexia ? "true" : "false";
    raiz.dataset.focusMode = preferencias.guiaLectura ? "true" : "false";
    raiz.style.setProperty("--lexi-font-scale", String(preferencias.escalaFuente));
    window.localStorage.setItem("lexibridge:preferencias", JSON.stringify(preferencias));
  }, [preferencias, preferenciasListas]);

  useEffect(() => {
    window.localStorage.setItem("lexibridge:centro", String(centroId));
  }, [centroId]);

  useEffect(() => {
    if (!preferencias.guiaLectura) return;
    const marcar = (evento: Event) => {
      const objetivo = evento.target;
      if (!(objetivo instanceof Element)) return;
      const bloque = objetivo.closest("[data-focus-block]");
      if (!bloque) return;
      document.querySelectorAll("[data-active-block]").forEach((nodo) => {
        nodo.removeAttribute("data-active-block");
      });
      bloque.setAttribute("data-active-block", "true");
    };
    document.addEventListener("click", marcar, true);
    document.addEventListener("focusin", marcar, true);
    return () => {
      document.removeEventListener("click", marcar, true);
      document.removeEventListener("focusin", marcar, true);
    };
  }, [preferencias.guiaLectura]);

  const centroActivo = centroPorId(centros, centroId) ?? centros[0] ?? null;
  const docentesActivos = usuarios.filter(
    (usuario) => usuario.centro_id === centroId && usuario.rol !== "estudiante",
  ).length;

  const recargarCentro = async (id: number) => {
    try {
      const [materialesRes, signosRes, sesionesRes] = await Promise.all([
        fetchMateriales(id),
        fetchSignos(id),
        fetchSesiones(id),
      ]);
      setMateriales(materialesRes.materiales);
      setSignos(signosRes.signos);
      setSesiones(sesionesRes.sesiones);
      setKpis(recalcularKpis(materialesRes.materiales, sesionesRes.sesiones));
      setAutorId(primerDocente(usuarios, id));
      setAvisoGlobal(`Datos del centro actualizados desde MariaDB.`);
    } catch (error) {
      setAvisoGlobal(error instanceof Error ? error.message : "No se pudo Actualizar el centro.");
    }
  };

  const cambiarCentro = (id: number) => {
    setCentroId(id);
    void recargarCentro(id);
  };

  const registrarSesion = (modulo: ModuloSesion, motor: string) => {
    if (centroId <= 0 || autorId <= 0) return;
    void saveSesion({
      centroId,
      usuarioId: autorId,
      materialId: null,
      modulo,
      motorProcesamiento: motor,
      latenciaMs: 15,
      tiempoAhorradoSeg: 60,
    })
      .then(({ sesion }) => {
        setSesiones((actuales) => {
          const siguiente = [sesion, ...actuales];
          setKpis(recalcularKpis(materiales, siguiente));
          return siguiente;
        });
      })
      .catch(() => {
        setAvisoGlobal("La métrica de la sesión no pudo registrarse.");
      });
  };

  const eliminarMaterial = async (id: number) => {
    try {
      await removeMaterial(id);
      const siguientes = materiales.filter((material) => material.id !== id);
      setMateriales(siguientes);
      setKpis(recalcularKpis(siguientes, sesiones));
      setAvisoGlobal(`Material ${id} eliminado del centro.`);
    } catch (error) {
      setAvisoGlobal(error instanceof Error ? error.message : "No se pudo eliminar el material.");
    }
  };

  const anadirSigno = async (datos: Record<string, unknown>) => {
    const { signo } = await saveSigno({ ...datos, centroId });
    if (signo) {
      setSignos((actuales) => [...actuales, signo]);
    } else {
      await recargarCentro(centroId);
    }
  };

  useEffect(() => {
    if (!avisoGlobal) return;
    const temporizador = setTimeout(() => setAvisoGlobal(""), 6000);
    return () => clearTimeout(temporizador);
  }, [avisoGlobal]);

  return (
    <>
      <AccessibilityToolbar preferencias={preferencias} onChange={setPreferencias} />
      <main id="contenido-principal">
        <B2BHeaderStats
          centros={centros}
          centroActivo={centroActivo}
          onCentroChange={cambiarCentro}
          kpis={kpis}
          docentesActivos={docentesActivos}
        />

        {avisoGlobal && (
          <div role="status" aria-live="polite" className="mx-auto mt-6 max-w-[1400px] px-4 sm:px-6 lg:px-8">
            <p className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-semibold text-teal-900">
              {avisoGlobal}
            </p>
          </div>
        )}

        <AdaptationStudio
          centroId={centroId}
          usuarios={usuarios}
          autorId={autorId}
          onAutorChange={setAutorId}
          draft={draft}
          onDraftChange={setDraft}
          signos={signos}
          transcripcion={transcripcion}
          onTranscripcionChange={setTranscripcion}
          onGuardado={() => void recargarCentro(centroId)}
          onRegistrarSesion={registrarSesion}
        />

        <CenterLibrary
          materiales={materiales}
          signos={signos}
          onCargar={(material) => {
            setDraft({
              asignatura: material.asignatura,
              titulo: material.titulo,
              contenido: material.contenido_original,
              descripcionGrafica: material.descripcion_visual_audio,
            });
            setTranscripcion(material.transcripcion_clase);
            document.getElementById("estudio")?.scrollIntoView({ behavior: "smooth", block: "start" });
            setAvisoGlobal(`Material «${material.titulo}» cargado en el estudio.`);
          }}
          onEliminar={(id) => void eliminarMaterial(id)}
          onAnadirSigno={anadirSigno}
          onEscuchar={(texto) => {
            voz.hablar(texto, 1);
            registrarSesion("visual", "web-speech-tts");
          }}
        />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-800 text-white">
              <IconBridge className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-black text-slate-900">LexiBridge</p>
              <p className="text-xs text-slate-500">Un puente entre todas las formas de aprender</p>
            </div>
          </div>
          <p className="max-w-xl text-xs leading-relaxed text-slate-500">
            100 % gratuita: voz y reconocimiento nativos del navegador, algoritmos locales de Lectura Fácil y LSE,
            y persistencia en MariaDB. Sin APIs de pago en producción.
          </p>
        </div>
      </footer>
    </>
  );
}

function primerDocente(usuarios: Usuario[], centroId: number): number {
  const candidato = usuarios.find(
    (usuario) => usuario.centro_id === centroId && (usuario.rol === "docente" || usuario.rol === "admin_centro"),
  );
  return candidato?.id ?? 0;
}
