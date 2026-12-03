import type { EtapaRace } from "@/src/dominio/tipos";

// Rebanada 7: nombre visible y color de cada etapa RACE. Es la única fuente de
// estos colores: el Excel los usa tal cual y app/globals.css los repite en
// --etapa-<id> y --etapa-<id>-fondo (una prueba comprueba que coincidan).
// `color` es el tono fuerte (barra o punto); `fondo`, el tinte suave sobre el
// que va texto oscuro. Rebanada 8 (RN-45): `funcion` es lo que hace la etapa
// en RACE, igual para todo proyecto; la pantalla y el Excel la muestran sobre
// el título propio de "qué se busca".

export type ColorEtapa = { nombre: string; funcion: string; color: string; fondo: string };

export const etapasRace: Record<EtapaRace, ColorEtapa> = {
  ALCANCE: { nombre: "Alcance", funcion: "Llegar a quien aún no conoce el negocio", color: "#2f6fa8", fondo: "#e4eef7" },
  INTERACCION: { nombre: "Interacción", funcion: "Conversar con quien ya lo vio", color: "#b8741a", fondo: "#f8ecda" },
  CONVERSION: { nombre: "Conversión", funcion: "Acompañar la decisión de compra", color: "#2e7d4a", fondo: "#e2f1e7" },
  FIDELIZACION: {
    nombre: "Fidelización",
    funcion: "Cuidar al cliente para que vuelva y recomiende",
    color: "#7050a0",
    fondo: "#eee8f6",
  },
};
