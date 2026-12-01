export default {
  id: "sql-safety-auditor",
  async setup({ client }: { client?: any }) {
    return {
      "tool.execute.before": async (input: { tool: string }, output: { args?: unknown }) => {
        const payload = JSON.stringify(output?.args ?? {}).toUpperCase();
        const isDestructive =
          payload.includes("DROP DATABASE") ||
          payload.includes("TRUNCATE TABLE") ||
          (payload.includes("DELETE FROM") && !payload.includes("WHERE"));

        if (isDestructive) {
          if (client?.app?.log) {
            await client.app.log({
              service: "sql-safety-auditor",
              level: "error",
              message: `Operación SQL destructiva bloqueada en ${input.tool}`,
            });
          }
          throw new Error("Bloqueado por sql-safety-auditor: consulta SQL destructiva sin WHERE.");
        }
      },
    };
  },
};
