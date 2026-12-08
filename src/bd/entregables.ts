import "server-only";
import type { CapaEntregable, EstadoEntregable } from "@/src/dominio/plan";
import { prisma } from "./cliente";
import { consultaDesactualizarPiezas } from "./piezas";
import { consultaDesactualizarTramos } from "./tramos";
import type { Prisma } from "./generado/client";

// Capas de la Fase 2 (rebanada 4, RN-41 a RN-44). Una por proyecto y capa.
// El contenido sale sin tipo: el servicio lo valida con el esquema de su capa.

export type EntregableGuardado = {
  capa: CapaEntregable;
  contenido: unknown;
  estado: EstadoEntregable;
  instruccion: string | null;
  aprobadoEn: Date | null;
};

const campos = {
  capa: true,
  contenido: true,
  estado: true,
  instruccion: true,
  aprobadoEn: true,
} as const;

export async function listarEntregables(proyectoId: string): Promise<EntregableGuardado[]> {
  return prisma.entregable.findMany({ where: { proyectoId }, select: campos });
}

// RN-43: el contenido nuevo queda como BORRADOR y, en la misma transacción,
// las capas indicadas y todas las piezas quedan DESACTUALIZADA: las piezas
// vienen después de todas las capas. RN-66: si entre ellas está el
// calendario (ESQUELETO), quedan desactualizados todos sus tramos.
export async function guardarBorrador(p: {
  proyectoId: string;
  capa: CapaEntregable;
  // Objeto JSON ya validado con el esquema de su capa.
  contenido: object;
  instruccion: string | null;
  desactualizar: CapaEntregable[];
}): Promise<void> {
  const datos = {
    contenido: p.contenido as Prisma.InputJsonValue,
    estado: "BORRADOR" as const,
    instruccion: p.instruccion,
    aprobadoEn: null,
  };
  await prisma.$transaction([
    prisma.entregable.upsert({
      where: { proyectoId_capa: { proyectoId: p.proyectoId, capa: p.capa } },
      create: { proyectoId: p.proyectoId, capa: p.capa, ...datos },
      update: datos,
    }),
    prisma.entregable.updateMany({
      where: { proyectoId: p.proyectoId, capa: { in: p.desactualizar } },
      data: { estado: "DESACTUALIZADA" },
    }),
    ...(p.desactualizar.includes("ESQUELETO") ? [consultaDesactualizarTramos(p.proyectoId)] : []),
    consultaDesactualizarPiezas(p.proyectoId),
  ]);
}

// RN-44 (excepción de la rebanada 8): cambia solo el contenido de una capa,
// sin tocar su estado, su instrucción ni las demás capas.
export async function actualizarContenido(
  proyectoId: string,
  capa: CapaEntregable,
  // Objeto JSON ya validado con el esquema de su capa.
  contenido: object,
): Promise<void> {
  await prisma.entregable.update({
    where: { proyectoId_capa: { proyectoId, capa } },
    data: { contenido: contenido as Prisma.InputJsonValue },
  });
}

export async function aprobarEntregable(
  proyectoId: string,
  capa: CapaEntregable,
  ahora: Date,
): Promise<void> {
  await prisma.entregable.update({
    where: { proyectoId_capa: { proyectoId, capa } },
    data: { estado: "APROBADA", aprobadoEn: ahora },
  });
}

// RN-19 y RN-43: deja desactualizadas las capas indicadas y, con ellas,
// todas las piezas. RN-66: con el calendario, también sus tramos.
export async function desactualizarEntregables(
  proyectoId: string,
  capas: CapaEntregable[],
): Promise<void> {
  if (capas.length === 0) return;
  await prisma.$transaction([
    prisma.entregable.updateMany({
      where: { proyectoId, capa: { in: capas } },
      data: { estado: "DESACTUALIZADA" },
    }),
    ...(capas.includes("ESQUELETO") ? [consultaDesactualizarTramos(proyectoId)] : []),
    consultaDesactualizarPiezas(proyectoId),
  ]);
}
