import "server-only";
import { prisma } from "./cliente";
import type { Prisma } from "./generado/client";

export type EstadoMensaje = "GENERANDO" | "LISTO" | "ERROR";
export type RolMensaje = "USUARIO" | "ASISTENTE";

export type MensajeGuardado = {
  id: string;
  rol: RolMensaje;
  estado: EstadoMensaje;
  contenido: unknown;
  creadoEn: Date;
  costoMicroUsd: number | null;
  esfuerzo: string | null;
};

export async function crearMensaje(proyectoId: string, rol: RolMensaje): Promise<string> {
  const creado = await prisma.mensaje.create({
    data: { proyectoId, rol, estado: "GENERANDO" },
    select: { id: true },
  });
  return creado.id;
}

// RT-15: guarda el contenido final y enlaza la llamada que lo generó.
export async function completarMensaje(
  id: string,
  contenido: Prisma.InputJsonValue,
  llamadaIaId: string,
): Promise<void> {
  await prisma.mensaje.update({
    where: { id },
    data: { contenido, llamadaIaId, estado: "LISTO" },
  });
}

export async function marcarMensajeError(id: string): Promise<void> {
  await prisma.mensaje.update({ where: { id }, data: { estado: "ERROR" } });
}

// Últimos mensajes del proyecto, del más nuevo al más viejo, con su costo.
export async function listarUltimosMensajes(
  proyectoId: string,
  cantidad: number,
): Promise<MensajeGuardado[]> {
  const filas = await prisma.mensaje.findMany({
    where: { proyectoId },
    orderBy: { creadoEn: "desc" },
    take: cantidad,
    include: { llamadaIa: { select: { costoMicroUsd: true, esfuerzo: true } } },
  });
  return filas.map((f) => ({
    id: f.id,
    rol: f.rol,
    estado: f.estado,
    contenido: f.contenido,
    creadoEn: f.creadoEn,
    costoMicroUsd: f.llamadaIa?.costoMicroUsd ?? null,
    esfuerzo: f.llamadaIa?.esfuerzo ?? null,
  }));
}
