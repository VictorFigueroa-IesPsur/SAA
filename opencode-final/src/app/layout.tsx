import type { Metadata } from "next";

import { SensorialProvider } from "@/components/SensorialProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "LexiBridge — Un puente entre todas las formas de aprender",
  description:
    "Aula sensorial adaptativa: accesibilidad visual, auditiva, cognitiva y Lengua de Signos Española.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" data-profile="calma" suppressHydrationWarning>
      <body className="antialiased">
        <a
          href="#contenido-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:min-h-12 focus:rounded-2xl focus:bg-indigo-900 focus:px-4 focus:py-3 focus:text-white focus:shadow-lift"
        >
          Saltar al contenido principal
        </a>
        <SensorialProvider>{children}</SensorialProvider>
      </body>
    </html>
  );
}
