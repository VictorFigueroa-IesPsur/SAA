"use client";

import { useMemo, useState } from "react";

import {
  IconAlert,
  IconBrain,
  IconCheck,
  IconEar,
  IconEye,
  IconHands,
  IconSave,
} from "@/components/Icons";
import { AuditoryPanel } from "@/components/panels/AuditoryPanel";
import { CognitivePanel } from "@/components/panels/CognitivePanel";
import { SignPanel } from "@/components/panels/SignPanel";
import { VisualPanel } from "@/components/panels/VisualPanel";
import { saveMaterial } from "@/lib/api";
import { EXAMPLE_DRAFTS, simplifyText, textToGlosses } from "@/lib/lexi";
import { PdfImportCard } from "@/components/pdf/PdfImportCard";
import type { AdaptacionDraft, Material, Signo, Usuario } from "@/lib/types";

type TabId = "visual" | "auditivo" | "cognitivo" | "signos";

interface AdaptationStudioProps {
  centroId: number;
  usuarios: Usuario[];
  autorId: number;
  onAutorChange: (id: number) => void;
  draft: AdaptacionDraft;
  onDraftChange: (draft: AdaptacionDraft) => void;
  signos: Signo[];
  transcripcion: string;
  onTranscripcionChange: (valor: string) => void;
  onGuardado: (material: Material) => void;
  onRegistrarSesion: (modulo: "visual" | "auditivo" | "cognitivo" | "signos_a_voz" | "voz_a_signos", motor: string) => void;
  vista?: "completa" | "entrada" | "adaptacion" | "signos";
}

const TABS: Array<{ id: TabId; etiqueta: string; Icono: typeof IconEye; descripcion: string }> = [
  { id: "visual", etiqueta: "Visual", Icono: IconEye, descripcion: "Voz y descripción" },
  { id: "auditivo", etiqueta: "Auditivo", Icono: IconEar, descripcion: "Subtítulos y resumen" },
  { id: "cognitivo", etiqueta: "Cognitivo", Icono: IconBrain, descripcion: "Lectura Fácil" },
  { id: "signos", etiqueta: "LexiBridge Sign", Icono: IconHands, descripcion: "LSE bidireccional" },
];

export function AdaptationStudio({
  centroId,
  usuarios,
  autorId,
  onAutorChange,
  draft,
  onDraftChange,
  signos,
  transcripcion,
  onTranscripcionChange,
  onGuardado,
  onRegistrarSesion,
  vista = "completa",
}: AdaptationStudioProps) {
  const [tabActiva, setTabActiva] = useState<TabId>("visual");
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");

  const tabsVisibles = useMemo(
    () =>
      vista === "signos"
        ? TABS.filter((t) => t.id === "signos")
        : vista === "adaptacion"
          ? TABS.filter((t) => t.id !== "signos")
          : TABS,
    [vista],
  );
  const tabActual = tabsVisibles.some((t) => t.id === tabActiva) ? tabActiva : (tabsVisibles[0]?.id ?? "visual");

  const simplificacion = useMemo(() => simplifyText(draft.contenido), [draft.contenido]);
  const glosas = useMemo(
    () =>
      textToGlosses(`${draft.titulo}. ${draft.contenido}`, signos)
        .map((item) => item.glosa)
        .filter((glosa, index, lista) => lista.indexOf(glosa) === index),
    [draft.titulo, draft.contenido, signos],
  );

  const autores = usuarios.filter(
    (usuario) => usuario.centro_id === centroId && usuario.rol !== "estudiante",
  );

  const cambiarCampo = (campo: keyof AdaptacionDraft, valor: string) => {
    onDraftChange({ ...draft, [campo]: valor });
  };

  const guardar = async () => {
    if (!draft.titulo.trim() || !draft.contenido.trim() || !draft.asignatura.trim()) {
      setMensaje("Completa asignatura, título y texto académico antes de guardar.");
      return;
    }
    if (autorId <= 0) {
      setMensaje("Selecciona un docente autor del material.");
      return;
    }

    setGuardando(true);
    setMensaje("Guardando adaptación y registrando métrica en MariaDB…");
    const inicio = performance.now();
    try {
      const resultado = await saveMaterial({
        centroId,
        autorId,
        asignatura: draft.asignatura,
        titulo: draft.titulo,
        contenido: draft.contenido,
        versionLecturaFacil: simplificacion.texto,
        pasosCognitivos: simplificacion.pasos,
        descripcionVisualAudio: draft.descripcionGrafica,
        transcripcionClase: transcripcion || `[00:00] ${draft.titulo}. ${draft.contenido.slice(0, 220)}`,
        glosasLse: glosas,
        latenciaMs: Math.max(1, Math.round(performance.now() - inicio)),
        tiempoAhorradoSeg: 360,
      });
      setMensaje(`Adaptación guardada correctamente (ID ${resultado.material.id}).`);
      onGuardado(resultado.material);
    } catch (error) {
      setMensaje(error instanceof Error ? error.message : "No se pudo guardar la adaptación.");
    } finally {
      setGuardando(false);
    }
  };

  const moverTab = (direccion: number) => {
    const indice = tabsVisibles.findIndex((tab) => tab.id === tabActual);
    if (indice < 0) return;
    const siguiente = (indice + direccion + tabsVisibles.length) % tabsVisibles.length;
    setTabActiva(tabsVisibles[siguiente].id);
  };

  return (
    <section id="estudio" aria-labelledby="estudio-title" className="w-full">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="lexi-kicker">Estudio de adaptación multimodal</p>
          <h2 id="estudio-title" className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
            De un apunte a cuatro experiencias accesibles
          </h2>
        </div>
        <p className="max-w-md text-sm opacity-70">
          El motor local genera voz, subtítulos, Lectura Fácil y glosas LSE. Todo se guarda en tu centro.
        </p>
      </div>

      <div className={`grid gap-6 ${vista === "completa" ? "lg:grid-cols-12" : ""}`}>
        {(vista === "completa" || vista === "entrada") && (
        <div className={`lexi-card p-5 lg:p-6 ${vista === "completa" ? "lg:col-span-4" : ""}`} data-focus-block="true">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Entrada docente</h3>
              <p className="text-xs text-slate-500">Contenido original de la clase</p>
            </div>
            <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-50 text-indigo-700">✎</span>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="studio-asignatura" className="lexi-label">Asignatura</label>
              <input
                id="studio-asignatura"
                value={draft.asignatura}
                maxLength={100}
                onChange={(event) => cambiarCampo("asignatura", event.target.value)}
                className="lexi-input"
                placeholder="Ej.: Sistemas Informáticos y Redes"
              />
            </div>
            <div>
              <label htmlFor="studio-titulo" className="lexi-label">Título del tema</label>
              <input
                id="studio-titulo"
                value={draft.titulo}
                maxLength={180}
                onChange={(event) => cambiarCampo("titulo", event.target.value)}
                className="lexi-input"
                placeholder="Ej.: Redes segmentadas con VLAN"
              />
            </div>
            <div>
              <label htmlFor="studio-contenido" className="lexi-label">Texto académico original</label>
              <textarea
                id="studio-contenido"
                value={draft.contenido}
                maxLength={100000}
                rows={7}
                onChange={(event) => cambiarCampo("contenido", event.target.value)}
                className="lexi-input resize-y"
                placeholder="Pega aquí el texto del tema o apunte… (también puedes importar PDF)"
              />
            </div>
            <div>
              <label htmlFor="studio-descripcion" className="lexi-label">Descripción del recurso gráfico</label>
              <textarea
                id="studio-descripcion"
                value={draft.descripcionGrafica}
                maxLength={10000}
                rows={3}
                onChange={(event) => cambiarCampo("descripcionGrafica", event.target.value)}
                className="lexi-input resize-y"
                placeholder="Explica qué muestra la imagen o diagrama…"
              />
            </div>
            <div>
              <label htmlFor="studio-autor" className="lexi-label">Docente autor</label>
              <select
                id="studio-autor"
                value={autorId}
                onChange={(event) => onAutorChange(Number(event.target.value))}
                className="lexi-input"
              >
                <option value={0}>Selecciona un docente</option>
                {autores.map((usuario) => (
                  <option key={usuario.id} value={usuario.id}>
                    {usuario.nombre_completo}
                  </option>
                ))}
              </select>
            </div>

            <PdfImportCard
              onExtraido={(r) => {
                onDraftChange({
                  ...draft,
                  titulo: draft.titulo.trim() ? draft.titulo : r.nombre,
                  contenido: r.texto,
                });
                setMensaje(`PDF importado: ${r.paginas} página(s), ${r.caracteres} caracteres.`);
              }}
            />

            <div>
              <p className="lexi-label">Muestras de prueba (texto)</p>
              <p className="mb-2 text-xs opacity-70">Carga un ejemplo para comprobar la adaptación y el guardado.</p>
              <div className="flex flex-wrap gap-2">
                {EXAMPLE_DRAFTS.map((ejemplo) => (
                  <button
                    key={ejemplo.etiqueta}
                    type="button"
                    aria-label={`Cargar ejemplo ${ejemplo.etiqueta}`}
                    onClick={() => {
                      onDraftChange(ejemplo.draft);
                      setMensaje(`Ejemplo «${ejemplo.etiqueta}» cargado en el estudio.`);
                    }}
                    className="lexi-btn-secondary px-3 py-1.5 text-xs"
                  >
                    {ejemplo.etiqueta}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              aria-label="Guardar adaptación en MariaDB"
              onClick={guardar}
              disabled={guardando}
              className="lexi-btn-primary w-full py-3"
            >
              <IconSave className="h-5 w-5" />
              {guardando ? "Guardando…" : "Guardar Adaptación en MariaDB"}
            </button>
            <p
              role="status"
              aria-live="polite"
              className={`rounded-lg p-3 text-xs font-semibold ${
                mensaje.includes("correctamente") || mensaje.includes("cargado")
                  ? "bg-emerald-50 text-emerald-800"
                  : mensaje.includes("No se pudo") || mensaje.includes("Completa") || mensaje.includes("Selecciona")
                    ? "bg-amber-50 text-amber-800"
                    : "bg-slate-50 text-slate-600"
              }`}
            >
              {mensaje || "El guardado crea el material y una sesión de accesibilidad en una transacción."}
            </p>

            <div className="grid gap-2 sm:grid-cols-3">
              <button
                type="button"
                className="lexi-btn-secondary w-full px-3 text-xs"
                onClick={async () => {
                  const texto = `# ${draft.titulo}\nAsignatura: ${draft.asignatura}\n\n## Texto original\n${draft.contenido}\n\n## Lectura fácil\n${simplificacion.texto}\n\n## Ideas clave\n${simplificacion.ideasClave.map((i, n) => `${n + 1}. ${i}`).join("\n")}\n\n## Pasos\n${simplificacion.pasos.join("\n")}\n\n## Glosario\n${simplificacion.glosario.map((g) => `- ${g.termino}: ${g.explicacion}`).join("\n")}\n\n## Glosas LSE\n${glosas.join(", ")}\n`;
                  try { await navigator.clipboard.writeText(texto); setMensaje("Adaptación copiada al portapapeles."); }
                  catch { setMensaje("No se pudo copiar. Puedes usar Descargar TXT."); }
                }}
              >
                Copiar adaptación
              </button>
              <button
                type="button"
                className="lexi-btn-secondary w-full px-3 text-xs"
                onClick={() => {
                  const texto = `# ${draft.titulo}\nAsignatura: ${draft.asignatura}\n\n## Texto original\n${draft.contenido}\n\n## Lectura fácil\n${simplificacion.texto}\n\n## Ideas clave\n${simplificacion.ideasClave.map((i, n) => `${n + 1}. ${i}`).join("\n")}\n\n## Pasos\n${simplificacion.pasos.join("\n")}\n\n## Glosario\n${simplificacion.glosario.map((g) => `- ${g.termino}: ${g.explicacion}`).join("\n")}\n\n## Glosas LSE\n${glosas.join(", ")}\n`;
                  const blob = new Blob([texto], { type: "text/plain;charset=utf-8" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `${(draft.titulo || "adaptacion").toLowerCase().replace(/[^a-z0-9]+/gi, "-")}.txt`;
                  a.click();
                  URL.revokeObjectURL(url);
                  setMensaje("Adaptación descargada en TXT.");
                }}
              >
                Descargar TXT
              </button>
              <button
                type="button"
                className="lexi-btn-secondary w-full px-3 text-xs"
                onClick={() => {
                  const win = window.open("", "_blank", "width=900,height=700");
                  if (!win) return;
                  const esc = (v: string) => v.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
                  win.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(draft.titulo || "Adaptación")}</title>
                  <style>body{font-family:Arial,sans-serif;max-width:900px;margin:24px auto;padding:0 16px;line-height:1.7;color:#111} h1,h2{color:#0f766e} .box{background:#f8fafc;border:1px solid #dbe4ea;border-radius:12px;padding:16px;margin:12px 0} li{margin:8px 0}</style></head><body>
                  <h1>${esc(draft.titulo || "Material adaptado")}</h1><p><strong>Asignatura:</strong> ${esc(draft.asignatura)}</p>
                  <h2>Lectura fácil</h2><div class="box">${esc(simplificacion.texto).replace(/\n/g,"<br>")}</div>
                  <h2>Ideas clave</h2><ol>${simplificacion.ideasClave.map((i)=>`<li>${esc(i)}</li>`).join("")}</ol>
                  <h2>Pasos</h2><ol>${simplificacion.pasos.map((i)=>`<li>${esc(i)}</li>`).join("")}</ol>
                  <h2>Glosario</h2><ul>${simplificacion.glosario.map((g)=>`<li><strong>${esc(g.termino)}</strong>: ${esc(g.explicacion)}</li>`).join("") || "<li>Sin glosario.</li>"}</ul>
                  <h2>Glosas LSE</h2><p>${esc(glosas.join(", ") || "Sin glosas")}</p>
                  <script>window.print();</script></body></html>`);
                  win.document.close();
                }}
              >
                Imprimir / PDF
              </button>
            </div>
          </div>
        </div>
        )}

        {(vista === "completa" || vista === "adaptacion" || vista === "signos") && (
        <div className={`lexi-card overflow-hidden ${vista === "completa" ? "lg:col-span-8" : ""}`} data-focus-block="true">
          {tabsVisibles.length > 1 && (
          <div
            role="tablist"
            aria-label="Modos de adaptación multimodal"
            className="flex flex-wrap gap-2 border-b p-3"
            style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface-alt)" }}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") {
                event.preventDefault();
                moverTab(1);
              }
              if (event.key === "ArrowLeft") {
                event.preventDefault();
                moverTab(-1);
              }
            }}
          >
            {tabsVisibles.map((tab) => {
              const seleccionada = tab.id === tabActual;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-label={`Pestaña ${tab.etiqueta}: ${tab.descripcion}`}
                  aria-selected={seleccionada}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={seleccionada ? 0 : -1}
                  onClick={() => setTabActiva(tab.id)}
                  className="lexi-btn flex-1 px-3 py-2.5 text-xs sm:text-sm"
                  style={
                    seleccionada
                      ? { background: "var(--bg-surface)", color: "var(--brand-teal)", border: "1px solid var(--border-subtle)", boxShadow: "0 8px 20px -16px rgba(15,118,110,0.6)" }
                      : { color: "var(--text-secondary)", border: "1px solid transparent" }
                  }
                >
                  <tab.Icono className="h-4 w-4" />
                  <span className="text-left">
                    <span className="block font-bold">{tab.etiqueta}</span>
                    <span className="hidden text-[10px] font-medium opacity-70 xl:block">{tab.descripcion}</span>
                  </span>
                </button>
              );
            })}
          </div>
          )}

          <div className="p-5 lg:p-6" role="tabpanel" id={`panel-${tabActual}`} aria-labelledby={tabsVisibles.length > 1 ? `tab-${tabActual}` : undefined} tabIndex={0}>
            {tabActual === "visual" && (
              <VisualPanel
                texto={draft.contenido}
                descripcion={draft.descripcionGrafica}
                onDescripcionChange={(valor) => cambiarCampo("descripcionGrafica", valor)}
                onRegistrar={() => onRegistrarSesion("visual", "web-speech-tts")}
              />
            )}
            {tabActual === "auditivo" && (
              <AuditoryPanel
                transcripcion={transcripcion}
                onTranscripcionChange={onTranscripcionChange}
                onRegistrar={(motor) => onRegistrarSesion("auditivo", motor)}
              />
            )}
            {tabActual === "cognitivo" && (
              <CognitivePanel
                resultado={simplificacion}
                textoOriginal={draft.contenido}
                onRegistrar={() => onRegistrarSesion("cognitivo", "motor-lectura-facil")}
              />
            )}
            {tabActual === "signos" && (
              <SignPanel
                signos={signos}
                textoBase={draft.contenido || draft.titulo}
                onRegistrar={(modulo, motor) => onRegistrarSesion(modulo, motor)}
              />
            )}
          </div>
        </div>
        )}
      </div>

      {glosas.length > 0 && (
        <p className="mt-4 flex items-center gap-2 text-xs text-slate-600" role="status" aria-live="polite">
          <IconCheck className="h-4 w-4 text-emerald-600" />
          {glosas.length} glosas LSE listas para guardar: {glosas.slice(0, 6).join(" · ")}
          {glosas.length > 6 ? " …" : ""}
        </p>
      )}
      {!draft.contenido && (
        <p className="mt-4 flex items-center gap-2 text-xs text-amber-700">
          <IconAlert className="h-4 w-4" />
          Carga un ejemplo o escribe texto para activar los cuatro modos de adaptación.
        </p>
      )}
    </section>
  );
}
