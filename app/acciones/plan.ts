"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { capasPlan } from "@/src/dominio/plan";
import { aprobarCapa } from "@/src/servicios/plan";

export type ResultadoAccion = { ok: true } | { ok: false; error: string };

const esquemaAprobar = z.object({ proyectoId: z.uuid(), capa: z.enum(capasPlan) });

// RN-44: aprueba una capa de la Fase 2.
export async function aprobarCapaAccion(entrada: {
  proyectoId: string;
  capa: string;
}): Promise<ResultadoAccion> {
  const datos = esquemaAprobar.safeParse(entrada);
  if (!datos.success) return { ok: false, error: "Entrada inválida" };
  try {
    await aprobarCapa(datos.data.proyectoId, datos.data.capa);
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
  revalidatePath(`/proyectos/${datos.data.proyectoId}/plan`);
  return { ok: true };
}
