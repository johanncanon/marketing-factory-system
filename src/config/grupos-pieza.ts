import type { IdGrupoPieza } from "@/src/dominio/piezas";

// RN-61: el color de fondo de cada grupo de campos de una pieza. Es la única
// fuente de estos colores: el Excel los usa tal cual en la fila de grupos de
// las hojas Piezas y Muestra, y app/globals.css los repite en
// --grupo-<id>-fondo para la pieza en la app (una prueba comprueba que
// coincidan). Son tintes suaves sobre los que va texto oscuro.
export const coloresGrupoPieza: Record<IdGrupoPieza, { fondo: string }> = {
  PUBLICAR: { fondo: "#dcebf7" },
  DISENIO: { fondo: "#f6e7d2" },
  WEB: { fondo: "#ebe4f5" },
};
