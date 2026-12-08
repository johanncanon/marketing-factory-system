import { z } from "zod";
import { esquemaEtapaRace } from "@/src/dominio/tipos";

// Salida de la tarea plan.esqueleto (RN-47). Una fila por pieza: es la orden
// de trabajo del redactor de la rebanada 5. Las reglas de semanas,
// frecuencia y listas las revisa src/dominio/calendario.ts. Rebanada 9
// (RN-47 y RN-65): cada fila guarda el dolor que ataca y la escena en que la
// buyer persona lo vive; el código revisa la cobertura.

export const esquemaFilaCalendario = z.object({
  semana: z.number().int().describe("Número de semana del plan (la primera es 1)."),
  etapa: esquemaEtapaRace,
  pilar: z.string().min(1).describe("Un pilar de la ficha, escrito igual."),
  persona: z.string().min(1).describe("El nombre exacto de una buyer persona."),
  dolor: z
    .string()
    .min(1)
    .describe(
      "Una necesidad, un dolor o una objeción de la buyer persona de la fila, copiado exactamente igual; de preferencia, uno de los que ataca su etapa en el embudo.",
    ),
  escena: z
    .string()
    .min(1)
    .describe("La situación concreta en que la buyer persona vive ese dolor: cuándo, dónde y qué está haciendo, en una frase."),
  canal: z.string().min(1).describe("Un canal de la ficha, escrito igual."),
  formato: z.string().min(1).describe("Un formato de la ficha, escrito igual."),
  tema: z
    .string()
    .min(1)
    .describe(
      "Idea central de la pieza en una frase, con un ángulo concreto y algo propio de este " +
        "negocio (producto, proceso, situación de sus clientes u objeción real). Nunca genérico.",
    ),
  objetivo: z
    .string()
    .min(1)
    .describe("Qué debe pensar o hacer quien lee la pieza tras verla, en una frase."),
  llamadoAccion: z
    .string()
    .min(1)
    .describe("La acción exacta que se pide, posible en ese canal y coherente con la etapa y el trato de la marca."),
});

export const esquemaEsqueleto = z.object({
  filas: z.array(esquemaFilaCalendario).min(1).describe("Una fila por pieza del tramo, ordenadas por semana."),
});

// RN-66: lo que se guarda de un tramo. Cada fila lleva el índice fijo de su
// ranura en la grilla del calendario, que pone el código (no la IA).
export const esquemaFilaIndexada = esquemaFilaCalendario.extend({ indice: z.number().int().min(0) });
export const esquemaContenidoTramo = z.object({ filas: z.array(esquemaFilaIndexada) });

export type FilaCalendario = z.infer<typeof esquemaFilaCalendario>;
export type FilaIndexada = z.infer<typeof esquemaFilaIndexada>;
export type Esqueleto = z.infer<typeof esquemaEsqueleto>;
export type ContenidoTramo = z.infer<typeof esquemaContenidoTramo>;
