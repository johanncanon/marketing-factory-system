import "server-only";
import { prisma } from "./cliente";

export type EstadoLlamadaIa =
  | "OK"
  | "ERROR"
  | "RECHAZO"
  | "TRUNCADA"
  | "ABORTADA"
  | "BLOQUEADA_TOPE";

export type FilaLlamadaIa = {
  proyectoId: string | null;
  tarea: string;
  modelo: string;
  esfuerzo: string;
  versionPrompt: string;
  tokensEntrada: number;
  tokensSalida: number;
  tokensEscrituraCache: number;
  tokensLecturaCache: number;
  costoMicroUsd: number;
  duracionMs: number;
  estado: EstadoLlamadaIa;
  mensajeError: string | null;
};

// RN-72: guarda el consumo de una llamada a la IA.
// Devuelve el id de la fila, para enlazarla con el mensaje que la originó.
export async function registrarLlamadaIa(fila: FilaLlamadaIa): Promise<string> {
  const creada = await prisma.llamadaIa.create({ data: fila, select: { id: true } });
  return creada.id;
}

// Gasto acumulado de un proyecto en micro-USD (RN-71, RN-81).
export async function sumarCostoProyecto(proyectoId: string): Promise<number> {
  const resultado = await prisma.llamadaIa.aggregate({
    where: { proyectoId },
    _sum: { costoMicroUsd: true },
  });
  return resultado._sum.costoMicroUsd ?? 0;
}
