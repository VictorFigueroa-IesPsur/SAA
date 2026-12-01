import type { Centro } from "@/lib/types";

export interface SeleccionLoginState {
  centroId: number;
  codigo: string;
  /** Centro cuyo código fue rellenado automáticamente por el botón Demo. */
  demoPara: number | null;
}

/**
 * Mantiene el código demo sincronizado con el centro elegido.
 * - Pulsar Demo siempre es idéntico: mismo centro, mismo código, sin importar cuántos clics se hagan.
 * - Cambiar de centro mientras hay un demo activo trae el código de ese centro.
 * - Escribir el código a mano desactiva el modo demo y nunca se sobrescribe.
 */
export function seleccionarCentroLogin(
  estado: SeleccionLoginState,
  seleccionado: Centro,
  rellenarDemo = false,
): SeleccionLoginState {
  const codigoDemo = seleccionado.codigo_acceso ?? "";

  if (rellenarDemo) {
    return { centroId: seleccionado.id, codigo: codigoDemo, demoPara: seleccionado.id };
  }

  if (estado.demoPara !== null && estado.demoPara !== seleccionado.id) {
    return { centroId: seleccionado.id, codigo: codigoDemo, demoPara: seleccionado.id };
  }

  return { ...estado, centroId: seleccionado.id };
}

export function escribirCodigoLogin(estado: SeleccionLoginState, codigo: string): SeleccionLoginState {
  return { ...estado, codigo, demoPara: null };
}

export function limpiarDemoLogin(estado: SeleccionLoginState): SeleccionLoginState {
  return { ...estado, codigo: "", demoPara: null };
}
