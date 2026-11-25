import "server-only";
import { prisma } from "./cliente";

export type Proyecto = {
  id: string;
  nombre: string;
  creadoEn: Date;
  actualizadoEn: Date;
};

export async function listarProyectos(): Promise<Proyecto[]> {
  return prisma.proyecto.findMany({ orderBy: { creadoEn: "desc" } });
}

export async function crearProyecto(nombre: string): Promise<Proyecto> {
  return prisma.proyecto.create({ data: { nombre } });
}
