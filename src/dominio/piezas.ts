import { normalizar } from "./embudo";
import type { EstadosCapas } from "./plan";

// Reglas de la muestra y de la redacción de piezas (rebanada 5) como
// funciones puras. Las filas se identifican por su posición en el esqueleto
// (empieza en 0); en los mensajes se muestran desde 1.

export type EstadoPieza = "REDACTADA" | "APROBADA" | "REVISION_HUMANA" | "DESACTUALIZADA";

type FilaMinima = { semana: number; canal: string; formato: string };

const numeroFila = (indice: number) => indice + 1;

// RN-54 y RN-55 (nota 8): además de la ficha, el redactor recibe estos datos
// originales de la entrevista, con sus citas. El origen de cada pieza se
// elige entre ellos.
export const clavesPaqueteRedactor = [
  "estrategia.tonoMarca",
  "estrategia.tratoMarca",
  "estrategia.queEvitar",
  "estrategia.propuestaValor",
  "situacion.productos",
  "situacion.productoEstrella",
] as const;

// RN-49: la muestra tiene una pieza por cada combinación de canal y formato
// del esqueleto. Devuelve la posición de la primera fila de cada una.
export function combinacionesMuestra(filas: FilaMinima[]): number[] {
  const vistas = new Set<string>();
  const indices: number[] = [];
  filas.forEach((f, i) => {
    const clave = `${normalizar(f.canal)}|${normalizar(f.formato)}`;
    if (vistas.has(clave)) return;
    vistas.add(clave);
    indices.push(i);
  });
  return indices;
}

// Una pieza por fila pedida, sin repetidas ni sobrantes. Vacío si cumple.
function revisarFilas(recibidas: number[], pedidas: number[], sobrante: string): string[] {
  const problemas = pedidas
    .filter((i) => !recibidas.includes(i))
    .map((i) => `Falta la pieza de la fila ${numeroFila(i)}.`);
  const vistas = new Set<number>();
  for (const i of recibidas) {
    if (!pedidas.includes(i)) problemas.push(`La fila ${numeroFila(i)} ${sobrante}.`);
    else if (vistas.has(i)) problemas.push(`La fila ${numeroFila(i)} está repetida.`);
    vistas.add(i);
  }
  return problemas;
}

// RN-49: devuelve los problemas de la muestra; vacío si es válida.
export function validarMuestra(indicesMuestra: number[], combinaciones: number[]): string[] {
  return revisarFilas(indicesMuestra, combinaciones, "no es de la muestra");
}

// RN-50: los lotes son por mes, y cada mes son 4 semanas del plan.
export const SEMANAS_POR_MES = 4;

export function mesDeSemana(semana: number): number {
  return Math.ceil(semana / SEMANAS_POR_MES);
}

// RN-50: el último mes puede quedar más corto.
export function mesesDelPlan(semanasPlan: number): number {
  return Math.ceil(semanasPlan / SEMANAS_POR_MES);
}

// RN-50: se redactan solo las filas del mes sin pieza. RN-43: una pieza
// desactualizada cuenta como sin pieza.
export function filasPorRedactar(
  filas: FilaMinima[],
  mes: number,
  piezas: { indiceFila: number; estado: EstadoPieza }[],
): number[] {
  const vigentes = new Set(piezas.filter((p) => p.estado !== "DESACTUALIZADA").map((p) => p.indiceFila));
  return filas.flatMap((f, i) => (mesDeSemana(f.semana) === mes && !vigentes.has(i) ? [i] : []));
}

// RN-49: las piezas se redactan con el esqueleto y la muestra aprobados.
export function puedeRedactar(estados: EstadosCapas): boolean {
  return estados.ESQUELETO === "APROBADA" && estados.MUESTRA === "APROBADA";
}

// RN-50 y RN-54: devuelve los problemas del lote; vacío si es válido. Cada
// fila pedida tiene una pieza, y cada pieza dice de qué datos del paquete
// viene.
export function validarLote(
  piezas: { indiceFila: number; origen: string[] }[],
  filasPedidas: number[],
  clavesPaquete: string[],
): string[] {
  const problemas = revisarFilas(
    piezas.map((p) => p.indiceFila),
    filasPedidas,
    "no se pidió en este lote",
  );
  for (const p of piezas) {
    if (p.origen.length === 0) {
      problemas.push(`La pieza de la fila ${numeroFila(p.indiceFila)} no indica de qué dato viene.`);
      continue;
    }
    const ajenas = p.origen.filter((c) => !clavesPaquete.includes(c));
    if (ajenas.length > 0) {
      problemas.push(
        `La pieza de la fila ${numeroFila(p.indiceFila)} cita un dato que no está en el paquete: ${ajenas.join(", ")}.`,
      );
    }
  }
  return problemas;
}
