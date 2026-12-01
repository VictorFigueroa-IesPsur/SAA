export async function safely<T>(loader: () => Promise<T>, fallback: T, etiqueta = "consulta"): Promise<T> {
  try {
    return await loader();
  } catch (error) {
    const detalle = error instanceof Error ? error.message : String(error);
    console.warn(`[lexibridge] MariaDB no disponible al ${etiqueta}: ${detalle}`);
    return fallback;
  }
}
