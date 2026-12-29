"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { capasPlan } from "@/src/dominio/plan";
import { esquemaEtapaRace } from "@/src/dominio/tipos";
import { aprobarCapa, aprobarTramo, bloquesFicha, editarFicha, editarQueSeBusca } from "@/src/servicios/plan";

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

const esquemaAprobarTramo = z.object({ proyectoId: z.uuid(), etapa: esquemaEtapaRace });

// RN-66: aprueba un tramo del calendario (una etapa).
export async function aprobarTramoAccion(entrada: {
  proyectoId: string;
  etapa: string;
}): Promise<ResultadoAccion> {
  const datos = esquemaAprobarTramo.safeParse(entrada);
  if (!datos.success) return { ok: false, error: "Entrada inválida" };
  try {
    await aprobarTramo(datos.data.proyectoId, datos.data.etapa);
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
  revalidatePath(`/proyectos/${datos.data.proyectoId}/plan`);
  return { ok: true };
}

const parte = z.string().trim().min(1).max(2000);
const esquemaEditarQueSeBusca = z.object({
  proyectoId: z.uuid(),
  etapa: esquemaEtapaRace,
  partes: z.object({ titulo: parte, aQuien: parte, piensan: parte, hacen: parte, mensajeCentral: parte }),
});

// RN-44 (excepción) y RN-45: edita a mano "qué se busca" de una etapa del
// embudo en borrador.
export async function editarQueSeBuscaAccion(entrada: {
  proyectoId: string;
  etapa: string;
  partes: Record<string, string>;
}): Promise<ResultadoAccion> {
  const datos = esquemaEditarQueSeBusca.safeParse(entrada);
  if (!datos.success) return { ok: false, error: "Ninguna parte puede quedar vacía." };
  try {
    await editarQueSeBusca(datos.data.proyectoId, datos.data.etapa, datos.data.partes);
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
  revalidatePath(`/proyectos/${datos.data.proyectoId}/plan`);
  return { ok: true };
}

const esquemaEditarFicha = z.object({
  proyectoId: z.uuid(),
  bloque: z.enum(bloquesFicha),
  lineas: z.array(z.string().max(2000)).max(60),
});

// RN-44 (excepción): edita a mano un bloque de la ficha en borrador.
export async function editarFichaAccion(entrada: {
  proyectoId: string;
  bloque: string;
  lineas: string[];
}): Promise<ResultadoAccion> {
  const datos = esquemaEditarFicha.safeParse(entrada);
  if (!datos.success) return { ok: false, error: "El texto no se pudo leer: revisa que no sea demasiado largo." };
  try {
    await editarFicha(datos.data.proyectoId, datos.data.bloque, datos.data.lineas);
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
  revalidatePath(`/proyectos/${datos.data.proyectoId}/plan`);
  return { ok: true };
}
