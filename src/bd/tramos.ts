import "server-only";
import type { EstadoEntregable } from "@/src/dominio/plan";
import type { EtapaRace } from "@/src/dominio/tipos";
import { prisma } from "./cliente";
import type { Prisma } from "./generado/client";
import { consultaDesactualizarPiezas, consultaDesactualizarPiezasDeIndices } from "./piezas";

// Tramos del calendario (rebanada 9c, RN-66). Un tramo por proyecto, etapa y
// semana de inicio. El contenido sale sin tipo: el servicio lo valida con su
// esquema.

export type TramoGuardado = {
  etapa: EtapaRace;
  semanaInicio: number;
  semanaFin: number;
  contenido: unknown;
  estado: EstadoEntregable;
  instruccion: string | null;
  aprobadoEn: Date | null;
};

const campos = {
  etapa: true,
  semanaInicio: true,
  semanaFin: true,
  contenido: true,
  estado: true,
  instruccion: true,
  aprobadoEn: true,
} as const;

export async function listarTramos(proyectoId: string): Promise<TramoGuardado[]> {
  const tramos = await prisma.tramoCalendario.findMany({
    where: { proyectoId },
    select: campos,
    orderBy: { semanaInicio: "asc" },
  });
  // La etapa se guarda como texto; solo la escribe guardarTramoBorrador.
  return tramos.map((t) => ({ ...t, etapa: t.etapa as EtapaRace }));
}

// RN-43 y RN-66: el tramo nuevo queda como BORRADOR y, en la misma
// transacción, quedan desactualizadas las piezas de sus ranuras y, si se
// indica, la muestra. Con `todasLasPiezas` (el primer tramo de un proyecto con
// esqueleto de antes), quedan desactualizadas todas las piezas.
export async function guardarTramoBorrador(p: {
  proyectoId: string;
  etapa: EtapaRace;
  semanaInicio: number;
  semanaFin: number;
  // Objeto JSON ya validado con su esquema.
  contenido: object;
  instruccion: string | null;
  indices: number[];
  desactualizarMuestra: boolean;
  todasLasPiezas: boolean;
}): Promise<void> {
  const datos = {
    semanaFin: p.semanaFin,
    contenido: p.contenido as Prisma.InputJsonValue,
    estado: "BORRADOR" as const,
    instruccion: p.instruccion,
    aprobadoEn: null,
  };
  const guardar = prisma.tramoCalendario.upsert({
    where: {
      proyectoId_etapa_semanaInicio: { proyectoId: p.proyectoId, etapa: p.etapa, semanaInicio: p.semanaInicio },
    },
    create: { proyectoId: p.proyectoId, etapa: p.etapa, semanaInicio: p.semanaInicio, ...datos },
    update: datos,
  });
  const piezas = p.todasLasPiezas
    ? consultaDesactualizarPiezas(p.proyectoId)
    : consultaDesactualizarPiezasDeIndices(p.proyectoId, p.indices);
  if (!p.desactualizarMuestra) {
    await prisma.$transaction([guardar, piezas]);
    return;
  }
  await prisma.$transaction([
    guardar,
    piezas,
    prisma.entregable.updateMany({
      where: { proyectoId: p.proyectoId, capa: "MUESTRA" },
      data: { estado: "DESACTUALIZADA" },
    }),
  ]);
}

export async function aprobarTramo(
  proyectoId: string,
  etapa: EtapaRace,
  semanaInicio: number,
  ahora: Date,
): Promise<void> {
  await prisma.tramoCalendario.update({
    where: { proyectoId_etapa_semanaInicio: { proyectoId, etapa, semanaInicio } },
    data: { estado: "APROBADA", aprobadoEn: ahora },
  });
}

// RN-43: consulta que deja desactualizados todos los tramos del proyecto. Se
// usa dentro de las transacciones de src/bd/entregables.ts.
export function consultaDesactualizarTramos(proyectoId: string) {
  return prisma.tramoCalendario.updateMany({
    where: { proyectoId, estado: { not: "DESACTUALIZADA" } },
    data: { estado: "DESACTUALIZADA" },
  });
}
