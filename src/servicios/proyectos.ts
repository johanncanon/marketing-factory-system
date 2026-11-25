import "server-only";
import * as bdProyectos from "@/src/bd/proyectos";

export type { Proyecto } from "@/src/bd/proyectos";

export async function listarProyectos() {
  return bdProyectos.listarProyectos();
}

export async function crearProyecto(nombre: string) {
  return bdProyectos.crearProyecto(nombre);
}
