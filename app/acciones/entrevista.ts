"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { reprocesarPendientes } from "@/src/servicios/entrevista";

const esquemaProyecto = z.object({ proyectoId: z.uuid() });

// RN-23: vuelve a extraer las respuestas que quedaron SIN_EXTRAER.
export async function reprocesarAccion(formData: FormData): Promise<void> {
  const entrada = esquemaProyecto.safeParse({ proyectoId: formData.get("proyectoId") });
  if (!entrada.success) throw new Error("Proyecto inválido");
  await reprocesarPendientes(entrada.data.proyectoId);
  revalidatePath(`/proyectos/${entrada.data.proyectoId}/entrevista`);
}
