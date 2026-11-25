"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { crearProyecto } from "@/src/servicios/proyectos";

// Límite técnico de longitud (no es regla de negocio).
const esquemaCrearProyecto = z.object({
  nombre: z.string().trim().min(1, "El nombre es obligatorio").max(200),
});

export async function crearProyectoAccion(formData: FormData): Promise<void> {
  const entrada = esquemaCrearProyecto.safeParse({
    nombre: formData.get("nombre"),
  });
  if (!entrada.success) {
    throw new Error("Nombre de proyecto inválido");
  }
  await crearProyecto(entrada.data.nombre);
  revalidatePath("/");
}
