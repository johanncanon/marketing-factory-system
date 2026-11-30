import "server-only";
import type { EstadoProposito } from "@/src/dominio/proposito";
import type { Fase } from "@/src/dominio/tipos";
import { prisma } from "./cliente";

// Propósito refinado de una fase (rebanada 2, RN-17 y RN-18). Uno por
// proyecto y fase.

export type PropositoGuardado = {
  texto: string;
  estado: EstadoProposito;
  confirmadoEn: Date | null;
};

const campos = { texto: true, estado: true, confirmadoEn: true } as const;

export async function obtenerProposito(
  proyectoId: string,
  fase: Fase,
): Promise<PropositoGuardado | null> {
  return prisma.propositoRefinado.findUnique({
    where: { proyectoId_fase: { proyectoId, fase } },
    select: campos,
  });
}

// Los propósitos de todas las fases del proyecto (rebanada 3, RN-25).
export async function listarPropositos(
  proyectoId: string,
): Promise<(PropositoGuardado & { fase: Fase })[]> {
  return prisma.propositoRefinado.findMany({
    where: { proyectoId },
    select: { ...campos, fase: true },
  });
}

// RN-17: el borrador de la IA reemplaza al borrador anterior.
export async function guardarBorrador(proyectoId: string, fase: Fase, texto: string): Promise<void> {
  await prisma.propositoRefinado.upsert({
    where: { proyectoId_fase: { proyectoId, fase } },
    create: { proyectoId, fase, texto, estado: "BORRADOR" },
    update: { texto, estado: "BORRADOR", confirmadoEn: null },
  });
}

export async function confirmarProposito(
  proyectoId: string,
  fase: Fase,
  texto: string,
  ahora: Date,
): Promise<void> {
  await prisma.propositoRefinado.update({
    where: { proyectoId_fase: { proyectoId, fase } },
    data: { texto, estado: "CONFIRMADO", confirmadoEn: ahora },
  });
}

// RN-18: cambia el texto y conserva el estado.
export async function actualizarTexto(proyectoId: string, fase: Fase, texto: string): Promise<void> {
  await prisma.propositoRefinado.update({
    where: { proyectoId_fase: { proyectoId, fase } },
    data: { texto },
  });
}
