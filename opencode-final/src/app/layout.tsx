import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "LexiBridge — Un puente entre todas las formas de aprender",
  description:
    "Plataforma educativa B2B que adapta materiales a accesibilidad visual, auditiva, cognitiva y Lengua de Signos Española.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <a
          href="#contenido-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-indigo-900 focus:px-4 focus:py-3 focus:text-white focus:shadow-lift"
        >
          Saltar al contenido principal
        </a>
        {children}
      </body>
    </html>
  );
}
