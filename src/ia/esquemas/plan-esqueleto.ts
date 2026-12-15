import { z } from "zod";
import { LARGOS_FILA } from "@/src/dominio/calendario";
import { esquemaEtapaRace, esquemaFormula, esquemaIntencion } from "@/src/dominio/tipos";
import { tiposFormato } from "./plan-pieza";

// Salida de la tarea plan.esqueleto (RN-47). Una fila por publicación, con
// datos cortos: qué se publica, cuándo, dónde, para quién, qué dolor ataca,
// con qué intención y con qué fórmula. La escena y el objetivo son el brief
// interno del redactor. Las reglas de semanas, frecuencia, listas, tipo,
// intención y fórmula las revisa src/dominio/calendario.ts (RN-47 y RN-67). Los
// largos van en la descripción, no como restricción: la salida nativa de
// Anthropic no acepta minLength ni maxLength; el código avisa si se pasan
// (RN-65). El N° y el día los pone el código.

export const esquemaFilaCalendario = z.object({
  semana: z.number().int().describe("Número de semana del plan (la primera es 1)."),
  etapa: esquemaEtapaRace,
  pilar: z.string().min(1).describe("Un pilar de la ficha, escrito igual."),
  persona: z.string().min(1).describe("El nombre exacto de una buyer persona."),
  dolor: z
    .string()
    .min(1)
    .describe("Un dolor de la buyer persona de la fila, copiado exactamente igual; no una necesidad ni una objeción."),
  escena: z
    .string()
    .min(1)
    .describe(
      `Brief: la situación concreta en que la buyer persona vive ese dolor (cuándo, dónde y qué está haciendo), hasta ${LARGOS_FILA.escena} palabras.`,
    ),
  canal: z.string().min(1).describe("Un canal de la ficha, escrito igual."),
  formato: z.string().min(1).describe("Un formato de la ficha, escrito igual."),
  tipo: z.enum(tiposFormato).describe("El tipo de pieza en que cabe el formato de la fila."),
  intencion: esquemaIntencion.describe("Una intención permitida para la etapa de la fila."),
  formula: esquemaFormula.describe("Una fórmula de copy permitida para la etapa de la fila."),
  tema: z
    .string()
    .min(1)
    .describe(`De qué trata la pieza, con algo propio de este negocio, hasta ${LARGOS_FILA.tema} palabras. Nunca genérico.`),
  objetivo: z
    .string()
    .min(1)
    .describe("Brief: qué debe pensar o hacer quien lee la pieza tras verla, en una frase."),
  llamadoAccion: z
    .string()
    .min(1)
    .describe(`CTA: la acción que se pide, hasta ${LARGOS_FILA.llamadoAccion} palabras. El texto final lo escribe el redactor.`),
});

export const esquemaEsqueleto = z.object({
  filas: z.array(esquemaFilaCalendario).min(1).describe("Una fila por pieza del tramo, ordenadas por semana."),
});

// RN-66: lo que se guarda de un tramo. Cada fila lleva el índice fijo de su
// ranura en la grilla del calendario, que pone el código (no la IA). RN-43: un
// tramo guardado con un esquema anterior (sin tipo, intención ni fórmula) no se
// lee y cuenta como desactualizado.
export const esquemaFilaIndexada = esquemaFilaCalendario.extend({ indice: z.number().int().min(0) });
export const esquemaContenidoTramo = z.object({ filas: z.array(esquemaFilaIndexada) });

export type FilaCalendario = z.infer<typeof esquemaFilaCalendario>;
export type FilaIndexada = z.infer<typeof esquemaFilaIndexada>;
export type Esqueleto = z.infer<typeof esquemaEsqueleto>;
export type ContenidoTramo = z.infer<typeof esquemaContenidoTramo>;
