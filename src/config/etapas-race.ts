import type { EtapaRace } from "@/src/dominio/tipos";

// Rebanada 7: nombre visible y color de cada etapa RACE. Es la única fuente de
// estos colores: el Excel los usa tal cual y app/globals.css los repite en
// --etapa-<id> y --etapa-<id>-fondo (una prueba comprueba que coincidan).
// `color` es el tono fuerte (barra o punto); `fondo`, el tinte suave sobre el
// que va texto oscuro.

export type ColorEtapa = { nombre: string; color: string; fondo: string };

export const etapasRace: Record<EtapaRace, ColorEtapa> = {
  ALCANCE: { nombre: "Alcance", color: "#2f6fa8", fondo: "#e4eef7" },
  INTERACCION: { nombre: "Interacción", color: "#b8741a", fondo: "#f8ecda" },
  CONVERSION: { nombre: "Conversión", color: "#2e7d4a", fondo: "#e2f1e7" },
  FIDELIZACION: { nombre: "Fidelización", color: "#7050a0", fondo: "#eee8f6" },
};
