"use client";

import { useRouter } from "next/navigation";

import { IconBrain, IconEar, IconEye, IconHands, IconUsers } from "@/components/Icons";
import { useSensorial } from "@/components/SensorialProvider";
import type { ModuloPrioritario, PerfilSensorial, Usuario } from "@/lib/types";

interface AccessibilityPassportProps {
  usuarios: Usuario[];
}

const PERFILES: Record<
  Usuario["perfil_accesibilidad"],
  { perfil: PerfilSensorial; modulo: ModuloPrioritario; escala: number; ruta: string; etiqueta: string; icono: typeof IconEye }
> = {
  ninguno: { perfil: "calma", modulo: "multimodal", escala: 1, ruta: "/dashboard", etiqueta: "Multimodal", icono: IconUsers },
  visual: { perfil: "alto-contraste", modulo: "visual", escala: 1.35, ruta: "/estudio", etiqueta: "Visual", icono: IconEye },
  auditiva: { perfil: "alerta-visual", modulo: "auditivo", escala: 1.1, ruta: "/estudio", etiqueta: "Auditiva", icono: IconEar },
  cognitiva: { perfil: "lectura-facil", modulo: "cognitivo", escala: 1, ruta: "/estudio", etiqueta: "Cognitiva", icono: IconBrain },
  lengua_signos: { perfil: "calma", modulo: "signos", escala: 1.1, ruta: "/signos", etiqueta: "Lengua de Signos", icono: IconHands },
  multimodal: { perfil: "dislexia-focus", modulo: "multimodal", escala: 1.15, ruta: "/dashboard", etiqueta: "Multimodal", icono: IconUsers },
};

export function AccessibilityPassport({ usuarios }: AccessibilityPassportProps) {
  const sensorial = useSensorial();
  const router = useRouter();
  const destacados = usuarios.filter(
    (usuario) => usuario.perfil_accesibilidad !== "ninguno" || usuario.rol === "docente" || usuario.rol === "admin_centro",
  );

  const activar = (usuario: Usuario) => {
    const config = PERFILES[usuario.perfil_accesibilidad];
    sensorial.cambiarPerfil(config.perfil);
    sensorial.cambiarEscala(config.escala);
    sensorial.definirModulo(config.modulo);
    sensorial.definirUsuario(usuario.rol, usuario.nombre_completo);
    sensorial.activarPulso("success");
    if (config.modulo === "visual") sensorial.alternarRegla();
    const ruta = usuario.rol === "estudiante" ? "/estudio" : config.ruta;
    router.push(ruta);
  };

  return (
    <section className="lexi-card p-5 lg:p-6" aria-labelledby="pasaporte-title" data-focus-block="true" data-focus-target="true">
      <div className="mb-1 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-teal-100 text-teal-800">
          <IconUsers className="h-5 w-5" />
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Pasaporte de accesibilidad</p>
          <h2 id="pasaporte-title" className="text-lg font-black">Elige un alumno y adapta el aula</h2>
        </div>
      </div>
      <p className="mb-4 text-xs text-slate-600">
        Perfiles reales de MariaDB. Un clic simplifica el contenido, separa las ideas y ajusta contraste o regla según el alumno.
      </p>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {destacados.map((usuario) => {
          const config = PERFILES[usuario.perfil_accesibilidad];
          return (
            <button
              key={usuario.id}
              type="button"
              aria-label={`Activar pasaporte de ${usuario.nombre_completo}, perfil ${config.etiqueta}`}
              onClick={() => activar(usuario)}
              className="group flex min-h-12 items-center gap-3 rounded-2xl border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-card"
              style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface-alt)" }}
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-indigo-800 shadow-sm">
                <config.icono className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold">{usuario.nombre_completo}</span>
                <span className="block text-[11px] text-slate-500">
                  {usuario.rol === "estudiante" ? "Alumno/a" : usuario.rol === "docente" ? "Docente" : "Admin"} · {config.etiqueta}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
