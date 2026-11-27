import type { EstadoClave } from "./entrevista";
import type { CatalogoDatos, Fase } from "./tipos";

// Reglas del propósito refinado (rebanada 2) como funciones puras.

export type EstadoProposito = "BORRADOR" | "CONFIRMADO";

// RN-17 y RN-16: las claves obligatorias que no quedaron resueltas
// (desconocidas, agotadas o nunca preguntadas). El borrador las nombra en la
// línea "Pendiente: …". Respeta el orden del catálogo.
export function clavesSinResolver(
  catalogo: CatalogoDatos,
  fase: Fase,
  estados: Record<string, EstadoClave>,
): string[] {
  return catalogo
    .filter((c) => c.fase === fase && c.obligatoria && estados[c.clave] !== "RESUELTA")
    .map((c) => c.clave);
}

// RN-17: la IA redacta solo cuando la fase cerró. Un propósito confirmado ya
// es definitivo: se edita a mano (RN-18), no se vuelve a redactar.
export function puedeRedactarProposito(p: {
  faseCerrada: boolean;
  estadoActual: EstadoProposito | null;
}): boolean {
  return p.faseCerrada && p.estadoActual !== "CONFIRMADO";
}

// RN-18: el propósito se puede editar, también después de confirmado; solo
// hace falta que exista.
export function puedeEditarProposito(estadoActual: EstadoProposito | null): boolean {
  return estadoActual !== null;
}
