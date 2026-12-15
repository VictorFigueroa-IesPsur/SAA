"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { IconReset } from "@/components/Icons";
import { useSensorial } from "@/components/SensorialProvider";

interface AppNavbarProps {
  centroNombre: string | null;
}

const ENLACES = [
  { href: "/", etiqueta: "Inicio" },
  { href: "/dashboard", etiqueta: "Panel" },
  { href: "/estudio", etiqueta: "Estudio" },
  { href: "/signos", etiqueta: "Signos" },
  { href: "/biblioteca", etiqueta: "Biblioteca" },
];

export function AppNavbar({ centroNombre }: AppNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const sensorial = useSensorial();

  const cerrarSesion = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    sensorial.activarPulso("success");
    router.push("/login");
    router.refresh();
  };

  const enlacesVisibles = ENLACES.filter(
    (e) => !(e.href === "/signos" && sensorial.rolActivo === "estudiante"),
  );

  return (
    <header className="sticky top-0 z-40 px-2 pt-2 sm:px-3 lg:px-4">
      <nav
        className="mx-auto flex w-full max-w-none flex-wrap items-center gap-2 rounded-[1.5rem] border px-3 py-2.5 backdrop-blur-md sm:gap-3 sm:px-4"
        style={{
          borderColor: "color-mix(in srgb, var(--border-subtle) 80%, white)",
          background: "color-mix(in srgb, var(--bg-surface) 88%, transparent)",
          boxShadow: "0 18px 45px -32px rgba(24,34,48,0.45)",
        }}
        aria-label="Navegación principal"
      >
        <Link href="/" className="group flex items-center gap-3 rounded-2xl px-1 py-1" aria-label="LexiBridge, ir al inicio">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/lexibridge-logo.png"
            alt="Logotipo de LexiBridge"
            className="h-11 w-11 rounded-2xl object-cover ring-1 ring-teal-900/10"
          />
          <span className="hidden sm:block">
            <span className="block text-sm font-black tracking-tight text-slate-900">LexiBridge</span>
            <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-teal-700">Aula sensorial</span>
          </span>
        </Link>

        <div className="order-3 flex w-full items-center gap-1.5 overflow-x-auto pb-1 sm:order-none sm:ml-auto sm:w-auto sm:overflow-visible sm:pb-0">
          {enlacesVisibles.map((enlace) => {
            const activo = pathname === enlace.href;
            return (
              <Link
                key={enlace.href}
                href={enlace.href}
                aria-current={activo ? "page" : undefined}
                className="flex min-h-11 shrink-0 items-center rounded-2xl px-3 text-xs font-bold transition sm:min-h-12 sm:px-4 sm:text-sm"
                style={
                  activo
                    ? { background: "var(--brand-ink)", color: "#fff" }
                    : { color: "var(--text-secondary)" }
                }
              >
                {enlace.etiqueta}
              </Link>
            );
          })}
        </div>

        {centroNombre ? (
          <div className="order-2 ml-auto flex items-center gap-2 sm:order-none sm:ml-0 sm:border-t-0 sm:pt-0" style={{ borderColor: "var(--border-subtle)" }}>
            <span
              className="hidden max-w-[14rem] truncate rounded-full px-3 py-2 text-xs font-bold lg:inline-block"
              style={{ background: "#ecfdf5", color: "#115e59" }}
              title={centroNombre}
            >
              {centroNombre}
            </span>
            <button
              type="button"
              aria-label="Cerrar sesión institucional"
              onClick={() => void cerrarSesion()}
              className="lexi-btn-secondary px-3 text-xs"
            >
              <IconReset className="h-4 w-4" />
              Salir
            </button>
          </div>
        ) : (
          <Link href="/login" className="lexi-btn-primary w-full px-4 text-xs sm:w-auto">
            Acceso centro
          </Link>
        )}
      </nav>
    </header>
  );
}
