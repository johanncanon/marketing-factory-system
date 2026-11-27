import "server-only";
import * as bdProyectos from "@/src/bd/proyectos";
import type { TratoEntrevista } from "@/src/dominio/tipos";

export type { Proyecto } from "@/src/bd/proyectos";

export async function listarProyectos() {
  return bdProyectos.listarProyectos();
}

export async function obtenerProyecto(id: string) {
  return bdProyectos.obtenerProyecto(id);
}

// RN-05: el trato se elige al crear el proyecto; "usted" por defecto.
export async function crearProyecto(nombre: string, trato: TratoEntrevista = "USTED") {
  return bdProyectos.crearProyecto(nombre, trato);
}
