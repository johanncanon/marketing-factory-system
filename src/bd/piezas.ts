import "server-only";
import type { EstadoPieza } from "@/src/dominio/piezas";
import { prisma } from "./cliente";
import type { Prisma } from "./generado/client";

// Piezas redactadas (rebanada 5, RN-50 a RN-54) y sus chequeos (RN-52 y
// RN-53). Una pieza por proyecto y fila del calendario (su índice fijo,
// RN-66). El contenido sale sin
// tipo: el servicio lo valida con su esquema.

export type ChequeoGuardado = { intento: number; problemas: unknown; aprobado: boolean };

export type PiezaGuardada = {
  id: string;
  indiceFila: number;
  mes: number;
  contenido: unknown;
  origen: unknown;
  estado: EstadoPieza;
  intentosReescritura: number;
  // El chequeo más reciente, si lo hay.
  ultimoChequeo: ChequeoGuardado | null;
};

const campos = {
  id: true,
  indiceFila: true,
  mes: true,
  contenido: true,
  origen: true,
  estado: true,
  intentosReescritura: true,
  chequeos: {
    select: { intento: true, problemas: true, aprobado: true },
    orderBy: { creadoEn: "desc" },
    take: 1,
  },
} as const;

export async function listarPiezas(proyectoId: string): Promise<PiezaGuardada[]> {
  const filas = await prisma.pieza.findMany({ where: { proyectoId }, select: campos, orderBy: { indiceFila: "asc" } });
  return filas.map(({ chequeos, ...p }) => ({ ...p, ultimoChequeo: chequeos[0] ?? null }));
}

// RN-50: guarda un lote como REDACTADA. Una pieza desactualizada de la misma
// fila se reemplaza (RN-43), y sus chequeos se borran: eran del contenido
// anterior.
export async function guardarPiezas(
  proyectoId: string,
  piezas: { indiceFila: number; mes: number; contenido: object; origen: string[] }[],
): Promise<void> {
  await prisma.$transaction([
    prisma.chequeoPieza.deleteMany({
      where: { pieza: { proyectoId, indiceFila: { in: piezas.map((p) => p.indiceFila) } } },
    }),
    ...piezas.map((p) => {
      const datos = {
        mes: p.mes,
        contenido: p.contenido as Prisma.InputJsonValue,
        origen: p.origen,
        estado: "REDACTADA" as const,
        intentosReescritura: 0,
      };
      return prisma.pieza.upsert({
        where: { proyectoId_indiceFila: { proyectoId, indiceFila: p.indiceFila } },
        create: { proyectoId, indiceFila: p.indiceFila, ...datos },
        update: datos,
      });
    }),
  ]);
}

// RN-52: guarda el resultado de un chequeo.
export async function guardarChequeo(
  piezaId: string,
  c: { intento: number; problemas: string[]; aprobado: boolean },
): Promise<void> {
  await prisma.chequeoPieza.create({ data: { piezaId, ...c } });
}

// RN-52 y RN-53: cambia el estado de una pieza y, si se reescribió, su
// contenido, su origen y sus intentos. RN-43: una pieza que quedó
// desactualizada mientras se revisaba no se toca.
export async function actualizarPieza(
  piezaId: string,
  cambios: {
    estado: "REDACTADA" | "APROBADA" | "REVISION_HUMANA";
    contenido?: object;
    origen?: string[];
    intentosReescritura?: number;
  },
): Promise<void> {
  await prisma.pieza.updateMany({
    where: { id: piezaId, estado: { not: "DESACTUALIZADA" } },
    data: {
      estado: cambios.estado,
      ...(cambios.contenido ? { contenido: cambios.contenido as Prisma.InputJsonValue } : {}),
      ...(cambios.origen ? { origen: cambios.origen } : {}),
      ...(cambios.intentosReescritura !== undefined ? { intentosReescritura: cambios.intentosReescritura } : {}),
    },
  });
}

// RN-43 y RN-66: consulta que deja desactualizadas las piezas de unas filas
// (las ranuras de un tramo regenerado). Se usa en src/bd/tramos.ts.
export function consultaDesactualizarPiezasDeIndices(proyectoId: string, indices: number[]) {
  return prisma.pieza.updateMany({
    where: { proyectoId, indiceFila: { in: indices }, estado: { not: "DESACTUALIZADA" } },
    data: { estado: "DESACTUALIZADA" },
  });
}

// RN-43: consulta que deja desactualizadas todas las piezas del proyecto.
// Se usa dentro de las transacciones de src/bd/entregables.ts.
export function consultaDesactualizarPiezas(proyectoId: string) {
  return prisma.pieza.updateMany({
    where: { proyectoId, estado: { not: "DESACTUALIZADA" } },
    data: { estado: "DESACTUALIZADA" },
  });
}
