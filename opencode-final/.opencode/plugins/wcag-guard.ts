import { readFile } from "node:fs/promises";

export default {
  id: "wcag-guard",
  async setup({ client }: { client?: any }) {
    return {
      "file.edited": async ({ file }: { file: string }) => {
        if (!file || !file.endsWith(".tsx")) return;
        try {
          const content = await readFile(file, "utf-8");
          const warnings: string[] = [];

          if (/<img\b(?![^>]*\balt=)[^>]*>/i.test(content)) {
            warnings.push("Etiqueta <img> sin atributo alt.");
          }
          if (/<button\b(?![^>]*\b(aria-label|aria-labelledby)=)[^>]*>\s*<(svg|img)/i.test(content)) {
            warnings.push("Botón de icono sin aria-label.");
          }

          if (warnings.length > 0 && client?.app?.log) {
            await client.app.log({
              service: "wcag-guard",
              level: "warn",
              message: `Alerta WCAG en ${file}: ${warnings.join(" | ")}`,
            });
          }
        } catch {
          // Ignorar archivos eliminados o temporales
        }
      },
    };
  },
};
