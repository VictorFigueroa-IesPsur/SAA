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
      <main id="contenido-principal" className="pb-4">{children}</main>
      {mostrarPasaporte && usuarios.length > 0 && (
        <section className="mx-auto mt-4 w-full max-w-none px-2 sm:px-3 lg:px-4">
          <AccessibilityPassport usuarios={usuarios} />
        </section>
      )}
      <footer className="mt-16 px-4 pb-8 sm:px-6 lg:px-8">
        <div
          className="mx-auto flex w-full max-w-none flex-wrap items-center justify-between gap-5 rounded-[2rem] border px-4 py-5 sm:px-6"
          style={{ borderColor: "var(--border-subtle)", background: "color-mix(in srgb, var(--bg-surface) 92%, var(--bg-surface-alt))" }}
        >
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/lexibridge-logo.png" alt="Logotipo de LexiBridge" className="h-10 w-10 rounded-xl object-cover" />
            <div>
              <p className="text-sm font-black">LexiBridge</p>
              <p className="text-xs opacity-70">Un puente entre todas las formas de aprender</p>
            </div>
          </div>
          <p className="max-w-xl text-xs opacity-75">
            100 % gratuita: voz nativa, algoritmos locales y MariaDB. Sin APIs de pago.
          </p>
        </div>
      </footer>
      <AccessibilityToolbar />
      <ReadingRuler />
    </>
  );
}
