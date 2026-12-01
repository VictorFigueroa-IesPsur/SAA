"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { AdaptationStudio } from "@/components/AdaptationStudio";
import { CognitiveStepCards } from "@/components/CognitiveStepCards";
import { IconCheck, IconVolume } from "@/components/Icons";
import { useSensorial } from "@/components/SensorialProvider";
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

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-7">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Estudio de adaptación multimodal</p>
        <h1 className="mt-1 text-3xl font-black tracking-tight">De un apunte a cuatro experiencias accesibles</h1>
        <p className="mt-2 max-w-2xl text-sm opacity-75">
          Voz online MP3, transcripción y Lectura Fácil con semáforo de complejidad. Guarda cada adaptación en tu centro.
        </p>
      </header>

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

      <section className="mt-12" aria-labelledby="pasos-title">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Lectura Fácil · UNE 153101 EX</p>
            <h2 id="pasos-title" className="text-2xl font-black">Tarjetas con semáforo de complejidad</h2>
          </div>
          <button
            type="button"
            aria-label="Escuchar la versión en Lectura Fácil"
            onClick={() => hablar(simplificacion.texto)}
            className="lexi-btn-secondary px-3 text-xs"
          >
            <IconVolume className="h-4 w-4" /> Escuchar adaptación
          </button>
        </div>
        <CognitiveStepCards
          textoOriginal={draft.contenido}
          resultado={simplificacion}
          onEscuchar={hablar}
        />
      </section>

      {materiales.length > 0 && (
        <section className="mt-12" aria-labelledby="guardados-title">
          <h2 id="guardados-title" className="text-2xl font-black">Materiales guardados en el centro</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {materiales.slice(0, 9).map((material) => (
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
        </section>
      )}
    </div>
  );
}
