"use client";

import { useEffect, useState } from "react";

import { CenterLibrary } from "@/components/CenterLibrary";
import { IconBook, IconHands, IconLayers, IconPlus } from "@/components/Icons";
import { useSensorial } from "@/components/SensorialProvider";
import { SectionTabs, type SeccionTab } from "@/components/SectionTabs";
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

  const puedeEditar = sensorial.rolActivo === "docente" || sensorial.rolActivo === "admin_centro";

  const props = {
    materiales,
    signos: signosLocales,
    puedeEditar,
    onCargar: () => {
      sensorial.activarPulso("success");
      window.location.href = "/estudio";
    },
    onEliminar: (id: number) => {
      void removeMaterial(id).then(() => {
        setMateriales((actuales) => actuales.filter((material) => material.id !== id));
        sensorial.activarPulso("error");
      }).catch((e) => setAviso(e instanceof Error ? e.message : "No se pudo eliminar"));
    },
    onAnadirSigno: async (datos: Record<string, unknown>) => {
      const { signo } = await saveSigno({ ...datos, centroId });
      if (signo) setSignosLocales((actuales) => [...actuales, signo]);
      sensorial.activarPulso("success");
    },
    onEscuchar: (texto: string) => {
      const audio = new Audio(`/api/tts?q=${encodeURIComponent(texto.slice(0, 500))}`);
      void audio.play().catch(() => undefined);
      sensorial.activarPulso("voice");
    },
  };

  const tabs: SeccionTab[] = [
    { id: "materiales", etiqueta: "Materiales", descripcion: `${materiales.length} adaptados`, icono: IconBook, contenido: <CenterLibrary {...props} vista="materiales" /> },
    { id: "diccionario", etiqueta: "Diccionario LSE", descripcion: `${signosLocales.length} signos`, icono: IconHands, modulo: "signos", contenido: <CenterLibrary {...props} vista="diccionario" /> },
    ...(puedeEditar ? [{ id: "anadir", etiqueta: "Añadir signo", descripcion: "Ficha cinemática personalizada", icono: IconPlus, contenido: <CenterLibrary {...props} vista="anadir" /> } as SeccionTab] : []),
  ];

  return (
    <div className="mx-auto w-full max-w-none px-2 py-4 sm:px-3 lg:px-4 lg:py-6">
      <header className="lexi-page-header">
        <p className="lexi-kicker">Biblioteca y diccionario</p>
        <h1 className="mt-3 max-w-4xl text-3xl font-black tracking-tight sm:text-5xl">Tu archivo de aprendizaje adaptado.</h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed opacity-75 sm:text-base">Carga materiales, escucha su versión accesible y amplía el diccionario LSE de tu institución.</p>
      </header>
      {aviso && (
        <p role="status" aria-live="polite" className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm font-bold text-amber-900">
          {aviso} · <IconLayers className="inline h-4 w-4" /> Revisa las variables DB_* en Vercel.
        </p>
      )}
      <SectionTabs tabs={tabs} ariaLabel="Secciones de la biblioteca" idBase="biblioteca" />
    </div>
  );
}
