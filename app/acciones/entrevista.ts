"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { reprocesarPendientes } from "@/src/servicios/entrevista";
import { confirmarProposito, editarProposito } from "@/src/servicios/proposito";

const esquemaProyecto = z.object({ proyectoId: z.uuid() });

// RN-23: vuelve a extraer las respuestas que quedaron SIN_EXTRAER.
export async function reprocesarAccion(formData: FormData): Promise<void> {
  const entrada = esquemaProyecto.safeParse({ proyectoId: formData.get("proyectoId") });
  if (!entrada.success) throw new Error("Proyecto inválido");
  await reprocesarPendientes(entrada.data.proyectoId);
  revalidatePath(`/proyectos/${entrada.data.proyectoId}/entrevista`);
}

// RN-17 y RN-18: confirmar o editar el propósito refinado. Límite técnico
// del texto: 5000 caracteres.
const esquemaProposito = z.object({
  proyectoId: z.uuid(),
  texto: z.string().trim().min(1).max(5000),
});

export type ResultadoAccion = { ok: true } | { ok: false; error: string };

async function conProposito(
  entrada: unknown,
  accion: (proyectoId: string, texto: string) => Promise<void>,
): Promise<ResultadoAccion> {
  const datos = esquemaProposito.safeParse(entrada);
  if (!datos.success) return { ok: false, error: "El propósito no puede quedar vacío." };
  try {
    await accion(datos.data.proyectoId, datos.data.texto);
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
  revalidatePath(`/proyectos/${datos.data.proyectoId}/entrevista`);
  return { ok: true };
}

export async function confirmarPropositoAccion(entrada: {
  proyectoId: string;
  texto: string;
}): Promise<ResultadoAccion> {
  return conProposito(entrada, (proyectoId, texto) => confirmarProposito(proyectoId, texto));
}

export async function editarPropositoAccion(entrada: {
  proyectoId: string;
  texto: string;
}): Promise<ResultadoAccion> {
  return conProposito(entrada, editarProposito);
}
