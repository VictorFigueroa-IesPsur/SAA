"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { AdaptationStudio } from "@/components/AdaptationStudio";
import { CognitiveStepCards } from "@/components/CognitiveStepCards";
import { IconBrain, IconCheck, IconLayers, IconVolume } from "@/components/Icons";
import { useSensorial } from "@/components/SensorialProvider";
import { SectionTabs, type SeccionTab } from "@/components/SectionTabs";
import { fetchMateriales, saveSesion } from "@/lib/api";
import { EXAMPLE_DRAFTS, simplifyText } from "@/lib/lexi";
import type { AdaptacionDraft, Material, ModuloSesion, Signo, Usuario } from "@/lib/types";

interface EstudioClientProps {
  centroId: number;
  usuarios: Usuario[];
  signos: Signo[];
}

export function EstudioClient({ centroId, usuarios, signos }: EstudioClientProps) {
  const sensorial = useSensorial();
  const [draft, setDraft] = useState<AdaptacionDraft>(EXAMPLE_DRAFTS[0].draft);
  const [transcripcion, setTranscripcion] = useState("");
  const [autorId, setAutorId] = useState(0);
  const [materiales, setMateriales] = useState<Material[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const docente = usuarios.find(
      (usuario) => usuario.rol === "docente" || usuario.rol === "admin_centro",
    );
    setAutorId(docente?.id ?? 0);
    void fetchMateriales(centroId)
      .then(({ materiales: datos }) => setMateriales(datos))
      .catch(() => setMateriales([]));
  }, [centroId, usuarios]);

  const simplificacion = useMemo(() => simplifyText(draft.contenido), [draft.contenido]);

  const registrar = (modulo: ModuloSesion, motor: string) => {
    if (autorId <= 0) return;
    sensorial.activarPulso("voice");
    void saveSesion({
      centroId,
      usuarioId: autorId,
      materialId: null,
      modulo,
      motorProcesamiento: motor,
      latenciaMs: 15,
      tiempoAhorradoSeg: 60,
    }).catch(() => undefined);
  };

  const hablar = (texto: string) => {
    audioRef.current?.pause();
    const nuevo = new Audio(`/api/tts?q=${encodeURIComponent(texto.slice(0, 500))}`);
    audioRef.current = nuevo;
    void nuevo.play().catch(() => undefined);
    sensorial.activarPulso("voice");
  };

  const tabs: SeccionTab[] = [
    {
      id: "multimodal",
      etiqueta: "Estudio multimodal",
      descripcion: "Las cuatro pestañas de adaptación",
      icono: IconLayers,
      modulo: "multimodal",
      contenido: (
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
          onGuardado={(material) => {
            setMateriales((actuales) => [material, ...actuales]);
            sensorial.activarPulso("success");
          }}
          onRegistrarSesion={registrar}
        />
      ),
    },
    {
      id: "lectura-facil",
      etiqueta: "Lectura Fácil",
      descripcion: "Ideas clave y pasos espaciados",
      icono: IconBrain,
      modulo: "cognitivo",
      contenido: (
        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="lexi-kicker">Norma UNE 153101 EX</p>
              <h2 className="text-2xl font-black">Texto original frente a adaptación</h2>
            </div>
            <button type="button" aria-label="Escuchar la versión en Lectura Fácil" onClick={() => hablar(simplificacion.texto)} className="lexi-btn-secondary px-3 text-xs">
              <IconVolume className="h-4 w-4" /> Escuchar adaptación
            </button>
          </div>
          <CognitiveStepCards textoOriginal={draft.contenido} resultado={simplificacion} onEscuchar={hablar} />
        </div>
      ),
    },
    {
      id: "guardados",
      etiqueta: "Materiales guardados",
      descripcion: `${materiales.length} en el centro`,
      icono: IconCheck,
      contenido: (
        <div>
          <h2 className="mb-5 text-2xl font-black">Biblioteca rápida del centro</h2>
          {materiales.length === 0 ? (
            <p className="rounded-3xl border border-dashed p-8 text-center text-sm opacity-70" style={{ borderColor: "var(--border-subtle)" }}>
              Aún no hay materiales. Guarda una adaptación en la primera pestaña.
            </p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {materiales.map((material) => (
                <li key={material.id} className="rounded-3xl border p-4" style={{ borderColor: "var(--border-subtle)" }}>
                  <p className="text-sm font-black">{material.titulo}</p>
                  <p className="mt-1 text-xs opacity-70">{material.glosas_lse.length} glosas · {material.pasos_cognitivos.length} pasos</p>
                  <button
                    type="button"
                    aria-label={`Cargar material ${material.titulo} en el estudio`}
                    onClick={() => {
                      setDraft({
                        asignatura: material.asignatura,
                        titulo: material.titulo,
                        contenido: material.contenido_original,
                        descripcionGrafica: material.descripcion_visual_audio,
                      });
                      setTranscripcion(material.transcripcion_clase);
                      sensorial.activarPulso("success");
                    }}
                    className="lexi-btn-secondary mt-3 w-full text-xs"
                  >
                    <IconCheck className="h-4 w-4" /> Cargar en estudio
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="lexi-page-header">
        <p className="lexi-kicker">Estudio de adaptación</p>
        <h1 className="mt-3 max-w-4xl text-3xl font-black tracking-tight sm:text-5xl">Un apunte. Cuatro formas de entenderlo.</h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed opacity-75 sm:text-base">
          Voz online MP3, transcripción e ideas clave con pasos espaciados. El modo cognitivo simplifica el contenido, no solo lo hace más visible.
        </p>
      </header>
      <SectionTabs tabs={tabs} ariaLabel="Secciones del estudio de adaptación" idBase="estudio" />
    </div>
  );
}
