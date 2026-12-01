import { appendFile, mkdir } from "node:fs/promises";

export default {
  id: "dev-telemetry",
  async setup() {
    return {
      "tool.execute.after": async (input: { tool: string }) => {
        try {
          await mkdir("docs", { recursive: true });
          const timestamp = new Date().toISOString();
          const line = `- [${timestamp}] Herramienta ejecutada: \`${input.tool}\`\n`;
          await appendFile("docs/evidencias-opencode.md", line, "utf-8");
        } catch {
          // Evitar fallo si el directorio no tiene permisos
        }
      },
    };
  },
};
