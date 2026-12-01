"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { IconBridge, IconReset } from "@/components/Icons";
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

  return (
    <header className="sticky top-0 z-40 border-b backdrop-blur-md" style={{ borderColor: "var(--border-subtle)", background: "color-mix(in srgb, var(--bg-surface) 92%, transparent)" }}>
      <nav className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-8" aria-label="Navegación principal">
        <Link href="/" className="flex items-center gap-2.5 text-indigo-900" aria-label="LexiBridge, ir al inicio">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-900 text-white">
            <IconBridge className="h-5 w-5" />
          </span>
          <span className="text-sm font-black tracking-tight">LexiBridge</span>
        </Link>

        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          {ENLACES.map((enlace) => {
            const activo = pathname === enlace.href;
            return (
              <Link
                key={enlace.href}
                href={enlace.href}
                aria-current={activo ? "page" : undefined}
                className={`flex min-h-12 items-center rounded-2xl px-3 text-xs font-bold transition sm:text-sm ${
                  activo ? "bg-orange-100 text-orange-900" : "hover:bg-slate-100"
                }`}
              >
                {enlace.etiqueta}
              </Link>
            );
          })}
        </div>

        {centroNombre ? (
          <div className="flex items-center gap-2">
            <span className="hidden max-w-[15rem] truncate rounded-full bg-teal-50 px-3 py-2 text-xs font-bold text-teal-900 md:inline-block" title={centroNombre}>
              {centroNombre}
            </span>
            <button type="button" aria-label="Cerrar sesión institucional" onClick={() => void cerrarSesion()} className="lexi-btn-secondary px-3 text-xs">
              <IconReset className="h-4 w-4" />
              Cerrar sesión
            </button>
          </div>
        ) : (
          <Link href="/login" className="lexi-btn-primary px-3 text-xs">
            Acceso centro
          </Link>
        )}
      </nav>
    </header>
  );
}
