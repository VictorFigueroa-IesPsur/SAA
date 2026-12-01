"use client";

import { useEffect, useState } from "react";

import { CenterLibrary } from "@/components/CenterLibrary";
import { useSensorial } from "@/components/SensorialProvider";
import { fetchMateriales, removeMaterial, saveSigno } from "@/lib/api";
import type { Material, Signo } from "@/lib/types";

interface BibliotecaClientProps {
  centroId: number;
  signos: Signo[];
}

export function BibliotecaClient({ centroId, signos }: BibliotecaClientProps) {
  const sensorial = useSensorial();
  const [materiales, setMateriales] = useState<Material[]>([]);
  const [signosLocales, setSignosLocales] = useState<Signo[]>(signos);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    void fetchMateriales(centroId)
      .then(({ materiales: datos }) => setMateriales(datos))
      .catch(() => setAviso("No se pudo cargar la biblioteca del centro."));
  }, [centroId]);

  return (
    <div className="pt-12">
      {aviso && (
        <p role="status" aria-live="polite" className="mx-auto mb-4 max-w-[1400px] px-4 text-sm font-bold text-amber-700 sm:px-6 lg:px-8">
          {aviso}
        </p>
      )}
      <CenterLibrary
        materiales={materiales}
        signos={signosLocales}
        onCargar={() => {
          sensorial.activarPulso("success");
          window.location.href = "/estudio";
        }}
        onEliminar={(id) => {
          void removeMaterial(id).then(() => {
            setMateriales((actuales) => actuales.filter((material) => material.id !== id));
            sensorial.activarPulso("error");
          });
        }}
        onAnadirSigno={async (datos) => {
          const { signo } = await saveSigno({ ...datos, centroId });
          if (signo) setSignosLocales((actuales) => [...actuales, signo]);
          sensorial.activarPulso("success");
        }}
        onEscuchar={(texto) => {
          const audio = new Audio(`/api/tts?q=${encodeURIComponent(texto.slice(0, 500))}`);
          void audio.play().catch(() => undefined);
          sensorial.activarPulso("voice");
        }}
      />
    </div>
  );
}
