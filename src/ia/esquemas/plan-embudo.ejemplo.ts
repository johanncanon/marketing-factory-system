import type { QueSeBusca } from "./plan-embudo";

// "Qué se busca" válido y directo para las pruebas (RN-45 y RN-59). Solo lo
// usan los archivos *.test.ts: no es contenido real de ningún proyecto.
export function queSeBuscaEjemplo(cambios: Partial<QueSeBusca> = {}): QueSeBusca {
  return {
    titulo: "Darse a conocer como el café que se tuesta cada martes",
    aQuien: "Vecinos que pasan camino al trabajo y todavía no han entrado.",
    piensan: '"Aquí el café sabe a recién hecho, y está en mi camino."',
    hacen: "Pasan a probarlo y siguen la cuenta para ver el día de tueste.",
    mensajeCentral: "Café tostado cada martes, a dos cuadras de casa.",
    ...cambios,
  };
}
