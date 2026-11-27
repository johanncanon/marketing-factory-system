import "server-only";
import type { TratoEntrevista } from "@/src/dominio/tipos";
import { prisma } from "./cliente";

export type Proyecto = {
  id: string;
  nombre: string;
  tratoEntrevista: TratoEntrevista;
  creadoEn: Date;
  actualizadoEn: Date;
};

export async function listarProyectos(): Promise<Proyecto[]> {
  return prisma.proyecto.findMany({ orderBy: { creadoEn: "desc" } });
}

// RN-05: el trato es "usted" si no se indica otro.
export async function crearProyecto(
  nombre: string,
  tratoEntrevista: TratoEntrevista = "USTED",
): Promise<Proyecto> {
  return prisma.proyecto.create({ data: { nombre, tratoEntrevista } });
}

export async function obtenerProyecto(id: string): Promise<Proyecto | null> {
  return prisma.proyecto.findUnique({ where: { id } });
}

// Devuelve el primer proyecto con ese nombre o lo crea si no existe.
export async function buscarOCrearProyecto(nombre: string): Promise<Proyecto> {
  const existente = await prisma.proyecto.findFirst({
    where: { nombre },
    orderBy: { creadoEn: "asc" },
  });
  return existente ?? prisma.proyecto.create({ data: { nombre } });
}
