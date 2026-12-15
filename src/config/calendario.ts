import type { DiaSemana } from "@/src/dominio/calendario";
import type { TipoFormato } from "@/src/ia/esquemas/plan-pieza";

// RN-47: días de publicación según cuántas piezas lleva la semana (fila n:
// una semana con n piezas). Con 6 o más, de lunes a sábado: con más piezas,
// src/dominio/calendario.ts reparte los días en orden, repitiéndolos.
export const diasPorPiezas: readonly (readonly DiaSemana[])[] = [
  ["MAR"],
  ["MAR", "JUE"],
  ["LUN", "MIE", "VIE"],
  ["LUN", "MAR", "JUE", "VIE"],
  ["LUN", "MAR", "MIE", "JUE", "VIE"],
  ["LUN", "MAR", "MIE", "JUE", "VIE", "SAB"],
];

// RN-47 y RN-61: el nombre de cada uno de los 7 tipos (RN-51) en el
// calendario, igual en la pantalla y en el Excel.
export const nombresTipo: Record<TipoFormato, string> = {
  CARRUSEL: "Carrusel",
  VIDEO: "Video",
  IMAGEN: "Imagen",
  TEXTO: "Texto",
  CORREO: "Correo",
  BLOG: "Blog",
  PAGINA: "Página",
};

// RN-61: el tipo con el formato de la ficha, ej.: "Imagen (Diagramas de
// arquitectura)".
export function textoTipo(tipo: TipoFormato, formato: string): string {
  return `${nombresTipo[tipo]} (${formato.trim()})`;
}
