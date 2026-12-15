"use client";

import { useMemo, useState } from "react";

import { IconBook, IconHands, IconPlay, IconPlus, IconSearch, IconTrash, IconVolume } from "@/components/Icons";
import type { Material, Signo } from "@/lib/types";

interface CenterLibraryProps {
  materiales: Material[];
  signos: Signo[];
  puedeEditar?: boolean;
  onCargar: (material: Material) => void;
  onEliminar: (id: number) => void;
  onAnadirSigno: (datos: Record<string, unknown>) => Promise<void>;
  onEscuchar: (texto: string) => void;
  vista?: "todos" | "materiales" | "diccionario" | "anadir";
}

interface SignoForm {
  palabraClave: string;
  glosaLse: string;
  categoria: string;
  configuracionManual: string;
  ubicacionEspacial: string;
  movimiento: string;
  expresionFacial: string;
}

const FORM_VACIO: SignoForm = {
  palabraClave: "",
  glosaLse: "",
  categoria: "",
  configuracionManual: "",
  ubicacionEspacial: "",
  movimiento: "",
  expresionFacial: "",
};

export function CenterLibrary({
  materiales,
  signos,
  puedeEditar = false,
  onCargar,
  onEliminar,
  onAnadirSigno,
  onEscuchar,
  vista = "todos",
}: CenterLibraryProps) {
  const [busqueda, setBusqueda] = useState("");
  const [asignatura, setAsignatura] = useState("todas");
  const [busquedaSignos, setBusquedaSignos] = useState("");
  const [formulario, setFormulario] = useState<SignoForm>(FORM_VACIO);
  const [guardandoSigno, setGuardandoSigno] = useState(false);
  const [mensajeSigno, setMensajeSigno] = useState("");

  const asignaturas = useMemo(
    () => [...new Set(materiales.map((material) => material.asignatura))].sort((a, b) => a.localeCompare(b, "es")),
    [materiales],
  );

  const filtrados = useMemo(() => {
    const texto = busqueda.toLocaleLowerCase("es").trim();
    return materiales.filter((material) => {
      const coincideAsignatura = asignatura === "todas" || material.asignatura === asignatura;
      const coincideTexto =
        texto.length === 0 ||
        `${material.titulo} ${material.asignatura} ${material.contenido_original}`
          .toLocaleLowerCase("es")
          .includes(texto);
      return coincideAsignatura && coincideTexto;
    });
  }, [materiales, asignatura, busqueda]);

  const signosFiltrados = useMemo(() => {
    const texto = busquedaSignos.toLocaleLowerCase("es").trim();
    if (!texto) return signos;
    return signos.filter((signo) =>
      `${signo.palabra_clave} ${signo.glosa_lse} ${signo.categoria}`
        .toLocaleLowerCase("es")
        .includes(texto),
    );
  }, [signos, busquedaSignos]);

  const enviarSigno = async (evento: React.FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    setGuardandoSigno(true);
    setMensajeSigno("Añadiendo signo al diccionario del centro…");
    try {
      await onAnadirSigno(formulario as unknown as Record<string, unknown>);
      setFormulario(FORM_VACIO);
      setMensajeSigno("Signo personalizado añadido correctamente.");
    } catch (error) {
      setMensajeSigno(error instanceof Error ? error.message : "No se pudo añadir el signo.");
    } finally {
      setGuardandoSigno(false);
    }
  };

  return (
    <section id="biblioteca" aria-labelledby="biblioteca-title">
      <div className="mb-5">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Biblioteca y diccionario del centro</p>
        <h2 id="biblioteca-title" className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
          Todo el conocimiento adaptado, a un clic
        </h2>
      </div>

      <div className={`grid gap-6 ${vista === "todos" ? "xl:grid-cols-12" : ""}`}>
        {(vista === "todos" || vista === "materiales") && (
        <div className={`lexi-card p-5 lg:p-6 ${vista === "todos" ? "xl:col-span-7" : ""}`} data-focus-block="true">
          <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-100 text-indigo-700">
                <IconBook className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Materiales adaptados</h3>
                <p className="text-xs text-slate-500">{filtrados.length} de {materiales.length} materiales</p>
              </div>
            </div>
            <div className="relative w-full sm:w-64">
              <IconSearch aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={busqueda}
                onChange={(event) => setBusqueda(event.target.value)}
                aria-label="Buscar materiales por título, asignatura o contenido"
                placeholder="Buscar materiales…"
                className="lexi-input pl-9"
              />
            </div>
          </header>

          <div className="mb-4">
            <label htmlFor="filtro-asignatura" className="lexi-label">Filtrar por asignatura</label>
            <select
              id="filtro-asignatura"
              value={asignatura}
              onChange={(event) => setAsignatura(event.target.value)}
              className="lexi-input max-w-sm"
            >
              <option value="todas">Todas las asignaturas</option>
              {asignaturas.map((nombre) => (
                <option key={nombre} value={nombre}>{nombre}</option>
              ))}
            </select>
          </div>

          <ul className="space-y-3" aria-live="polite">
            {filtrados.length === 0 && (
              <li className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                No hay materiales que coincidan. Guarda una adaptación en el estudio para verla aquí.
              </li>
            )}
            {filtrados.map((material) => (
              <li key={material.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <span className="lexi-chip bg-indigo-50 text-indigo-800">{material.asignatura}</span>
                    <h4 className="mt-2 text-base font-bold text-slate-900">{material.titulo}</h4>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {material.version_lectura_facil || material.contenido_original}
                    </p>
                    <p className="mt-2 text-[11px] text-slate-500">
                      {material.pasos_cognitivos.length} pasos · {material.glosas_lse.length} glosas LSE
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      aria-label={`Cargar "${material.titulo}" en el estudio`}
                      onClick={() => onCargar(material)}
                      className="lexi-btn-primary px-2.5 py-2 text-xs"
                    >
                      <IconPlay className="h-4 w-4" />
                      Cargar
                    </button>
                    <button
                      type="button"
                      aria-label={`Escuchar en voz alta "${material.titulo}"`}
                      onClick={() => onEscuchar(`${material.titulo}. ${material.version_lectura_facil}`)}
                      className="lexi-btn-secondary px-2.5 py-2"
                    >
                      <IconVolume className="h-4 w-4" />
                    </button>
                    {puedeEditar && (<button
                      type="button"
                      aria-label={`Eliminar "${material.titulo}"`}
                      onClick={() => {
                        if (window.confirm(`¿Eliminar "${material.titulo}" del centro?`)) onEliminar(material.id);
                      }}
                      className="lexi-btn-secondary px-2.5 py-2 text-red-600 hover:border-red-300 hover:bg-red-50"
                    >
                      <IconTrash className="h-4 w-4" />
                    </button>)}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        )}

        {(vista === "todos" || vista === "diccionario" || vista === "anadir") && (
        <div className={vista === "todos" ? "xl:col-span-5" : ""}>
          <div className="lexi-card p-5 lg:p-6" data-focus-block="true">
            <header className="mb-4 flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-100 text-violet-700">
                <IconHands className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Diccionario LSE</h3>
                <p className="text-xs text-slate-500">{signos.length} signos disponibles</p>
              </div>
            </header>

            <div className="relative mb-4">
              <IconSearch aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={busquedaSignos}
                onChange={(event) => setBusquedaSignos(event.target.value)}
                aria-label="Buscar signos por palabra, glosa o categoría"
                placeholder="Buscar signos…"
                className="lexi-input pl-9"
              />
            </div>

            <ul className="max-h-72 space-y-2 overflow-y-auto pr-1" aria-live="polite">
              {signosFiltrados.length === 0 && (
                <li className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
                  No hay signos con esa búsqueda.
                </li>
              )}
              {signosFiltrados.map((signo) => (
                <li key={signo.id} className="rounded-xl border border-violet-100 bg-violet-50/40 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-violet-900">{signo.glosa_lse}</p>
                    <span className="lexi-chip bg-white text-violet-700">{signo.categoria}</span>
                  </div>
                  <p className="text-xs text-slate-600">{signo.palabra_clave} · {signo.configuracion_manual}</p>
                  <p className="mt-1 text-[11px] text-slate-500">{signo.ubicacion_espacial} · {signo.movimiento}</p>
                </li>
              ))}
            </ul>
          </div>

          {(puedeEditar && (vista === "todos" || vista === "anadir")) && (
          <form onSubmit={enviarSigno} className="lexi-card mt-6 p-5 lg:p-6" data-focus-block="true">
            <h3 className="mb-1 text-lg font-extrabold text-slate-900">Añadir signo del centro</h3>
            <p className="mb-4 text-xs text-slate-500">La ficha cinemática alimenta el avatar de LexiBridge Sign.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <CampoSigno id="signo-palabra" etiqueta="Palabra clave" valor={formulario.palabraClave} onChange={(valor) => setFormulario({ ...formulario, palabraClave: valor })} max={80} requerido />
              <CampoSigno id="signo-glosa" etiqueta="Glosa LSE" valor={formulario.glosaLse} onChange={(valor) => setFormulario({ ...formulario, glosaLse: valor })} max={80} requerido />
              <CampoSigno id="signo-categoria" etiqueta="Categoría" valor={formulario.categoria} onChange={(valor) => setFormulario({ ...formulario, categoria: valor })} max={60} requerido />
              <CampoSigno id="signo-config" etiqueta="Configuración manual" valor={formulario.configuracionManual} onChange={(valor) => setFormulario({ ...formulario, configuracionManual: valor })} max={120} requerido />
              <CampoSigno id="signo-ubicacion" etiqueta="Ubicación espacial" valor={formulario.ubicacionEspacial} onChange={(valor) => setFormulario({ ...formulario, ubicacionEspacial: valor })} max={120} requerido />
              <CampoSigno id="signo-movimiento" etiqueta="Movimiento" valor={formulario.movimiento} onChange={(valor) => setFormulario({ ...formulario, movimiento: valor })} max={150} requerido />
              <div className="sm:col-span-2">
                <CampoSigno id="signo-expresion" etiqueta="Expresión facial" valor={formulario.expresionFacial} onChange={(valor) => setFormulario({ ...formulario, expresionFacial: valor })} max={100} requerido />
              </div>
            </div>
            <button
              type="submit"
              aria-label="Añadir signo personalizado al diccionario"
              disabled={guardandoSigno}
              className="lexi-btn-primary mt-4 w-full py-2.5"
            >
              <IconPlus className="h-4 w-4" />
              {guardandoSigno ? "Guardando…" : "Añadir signo personalizado"}
            </button>
            <p role="status" aria-live="polite" className="mt-3 text-xs font-semibold text-slate-600">
              {mensajeSigno || "Los campos se validan antes de insertar en MariaDB."}
            </p>
          </form>
          )}
        </div>
        )}
      </div>
    </section>
  );
}

function CampoSigno({
  id,
  etiqueta,
  valor,
  onChange,
  max,
  requerido,
}: {
  id: string;
  etiqueta: string;
  valor: string;
  onChange: (valor: string) => void;
  max: number;
  requerido: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="lexi-label">{etiqueta}</label>
      <input
        id={id}
        value={valor}
        required={requerido}
        maxLength={max}
        onChange={(event) => onChange(event.target.value)}
        className="lexi-input"
      />
    </div>
  );
}
