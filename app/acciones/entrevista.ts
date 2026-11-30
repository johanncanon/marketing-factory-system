"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { esquemaFase } from "@/src/dominio/tipos";
import { continuarEntrevista, reprocesarPendientes } from "@/src/servicios/entrevista";
import { confirmarProposito, editarProposito } from "@/src/servicios/proposito";

const esquemaProyecto = z.object({ proyectoId: z.uuid() });

// RN-23: vuelve a extraer las respuestas que quedaron SIN_EXTRAER.
export async function reprocesarAccion(formData: FormData): Promise<void> {
  const entrada = esquemaProyecto.safeParse({ proyectoId: formData.get("proyectoId") });
  if (!entrada.success) throw new Error("Proyecto inválido");
  await reprocesarPendientes(entrada.data.proyectoId);
  revalidatePath(`/proyectos/${entrada.data.proyectoId}/entrevista`);
}

export type ResultadoAccion = { ok: true } | { ok: false; error: string };

function mensajeDe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// RN-25: pasa a la fase siguiente cuando el propósito ya está confirmado.
export async function continuarAccion(entrada: { proyectoId: string }): Promise<ResultadoAccion> {
  const datos = esquemaProyecto.safeParse(entrada);
  if (!datos.success) return { ok: false, error: "Proyecto inválido" };
  try {
    await continuarEntrevista(datos.data.proyectoId);
  } catch (error) {
    return { ok: false, error: mensajeDe(error) };
  }
  revalidatePath(`/proyectos/${datos.data.proyectoId}/entrevista`);
  return { ok: true };
}

// RN-17 y RN-18: confirmar o editar el propósito refinado. Límite técnico
// del texto: 5000 caracteres.
const esquemaProposito = z.object({
  proyectoId: z.uuid(),
  texto: z.string().trim().min(1).max(5000),
});

async function conProposito(
  entrada: unknown,
  accion: (proyectoId: string, texto: string) => Promise<void>,
): Promise<ResultadoAccion> {
  const datos = esquemaProposito.safeParse(entrada);
  if (!datos.success) return { ok: false, error: "El propósito no puede quedar vacío." };
  try {
    await accion(datos.data.proyectoId, datos.data.texto);
  } catch (error) {
    return { ok: false, error: mensajeDe(error) };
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

// RN-25: se edita el propósito de cualquier fase, también de las anteriores.
export async function editarPropositoAccion(entrada: {
  proyectoId: string;
  fase: string;
  texto: string;
}): Promise<ResultadoAccion> {
  const fase = esquemaFase.safeParse(entrada.fase);
  if (!fase.success) return { ok: false, error: "Fase inválida" };
  return conProposito(entrada, (proyectoId, texto) => editarProposito(proyectoId, fase.data, texto));
}
