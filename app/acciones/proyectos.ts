"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { esquemaTratoEntrevista } from "@/src/dominio/tipos";
import { crearProyecto } from "@/src/servicios/proyectos";

// Límite técnico de longitud (no es regla de negocio). RN-05: el trato
// llega del formulario y, si falta, es "usted".
const esquemaCrearProyecto = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio").max(200),
  trato: esquemaTratoEntrevista.default("USTED"),
});

export async function crearProyectoAccion(formData: FormData): Promise<void> {
  const entrada = esquemaCrearProyecto.safeParse({
    nombre: formData.get("nombre"),
    trato: formData.get("trato") ?? undefined,
  });
  if (!entrada.success) {
    throw new Error("Datos del proyecto inválidos");
  }
  await crearProyecto(entrada.data.nombre, entrada.data.trato);
  revalidatePath("/");
}
