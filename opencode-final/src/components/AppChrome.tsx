"use client";

import { AppNavbar } from "@/components/AppNavbar";
import { AccessibilityPassport } from "@/components/AccessibilityPassport";
import { AccessibilityToolbar } from "@/components/AccessibilityToolbar";
import { ReadingRuler } from "@/components/ReadingRuler";
import type { Centro, Usuario } from "@/lib/types";

interface AppChromeProps {
  centro: Centro | null;
  usuarios: Usuario[];
  mostrarPasaporte?: boolean;
  children: React.ReactNode;
}

export function AppChrome({ centro, usuarios, mostrarPasaporte = true, children }: AppChromeProps) {
  return (
    <>
      <AppNavbar centroNombre={centro?.nombre ?? null} />
      <main id="contenido-principal">{children}</main>
      {mostrarPasaporte && usuarios.length > 0 && (
        <section className="mx-auto mt-12 max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <AccessibilityPassport usuarios={usuarios} />
        </section>
      )}
      <footer className="mt-14 border-t" style={{ borderColor: "var(--border-subtle)", background: "var(--bg-surface)" }}>
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-4 py-8 text-xs sm:px-6 lg:px-8">
          <p className="font-black">LexiBridge · Un puente entre todas las formas de aprender</p>
          <p className="max-w-xl opacity-75">
            100 % gratuita: voz nativa, algoritmos locales y MariaDB. Sin APIs de pago.
          </p>
        </div>
      </footer>
      <AccessibilityToolbar />
      <ReadingRuler />
    </>
  );
}
