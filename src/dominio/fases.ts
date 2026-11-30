import type { EstadoProposito } from "./proposito";
import type { Fase } from "./tipos";

// Recorrido de las fases de la entrevista (rebanada 3) como funciones puras.

// RN-10: SOSTAC es la ruta, con sus 6 fases en orden. La ronda de huecos
// (REPASO) no es parte de la ruta.
export const fasesSostac = [
  "SITUACION",
  "OBJETIVOS",
  "ESTRATEGIA",
  "TACTICA",
  "ACCION",
  "CONTROL",
] as const satisfies readonly Fase[];
export type FaseSostac = (typeof fasesSostac)[number];

function esFaseSostac(fase: Fase): fase is FaseSostac {
  return (fasesSostac as readonly Fase[]).includes(fase);
}

// RN-25: la fase en curso es la última, en orden, que ya empezó (tiene
// mensajes). Como no se saltan fases, las anteriores ya están confirmadas.
export function faseActual(fasesIniciadas: Fase[]): FaseSostac {
  const iniciadas = fasesIniciadas.filter(esFaseSostac);
  return fasesSostac.findLast((f) => iniciadas.includes(f)) ?? "SITUACION";
}

// RN-25: la fase que sigue, o null después de Control.
export function siguienteFase(fase: FaseSostac): FaseSostac | null {
  return fasesSostac[fasesSostac.indexOf(fase) + 1] ?? null;
}

// RN-25: el avance muestra "Fase N de 6".
export function numeroFase(fase: FaseSostac): number {
  return fasesSostac.indexOf(fase) + 1;
}

// RN-25: se continúa solo a la fase siguiente y solo con el propósito de la
// fase en curso confirmado. No se pueden saltar fases.
export function puedeContinuar(p: {
  fase: FaseSostac;
  estadoProposito: EstadoProposito | null;
}): boolean {
  return p.estadoProposito === "CONFIRMADO" && siguienteFase(p.fase) !== null;
}

// RN-25: al confirmar el propósito de Control, la entrevista está completa.
export function entrevistaCompleta(p: {
  fase: FaseSostac;
  estadoProposito: EstadoProposito | null;
}): boolean {
  return p.fase === "CONTROL" && p.estadoProposito === "CONFIRMADO";
}
