import { z } from "zod";
import { esquemaEtapaRace } from "@/src/dominio/tipos";

// Salida de la tarea plan.esqueleto (RN-47). Una fila por pieza: es la orden
// de trabajo del redactor de la rebanada 5. Las reglas de semanas,
// frecuencia y listas las revisa src/dominio/calendario.ts.

export const esquemaFilaCalendario = z.object({
  semana: z.number().int().describe("Número de semana del plan (la primera es 1)."),
  etapa: esquemaEtapaRace,
  pilar: z.string().min(1).describe("Un pilar de la ficha, escrito igual."),
  persona: z.string().min(1).describe("El nombre de una buyer persona, escrito igual."),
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
    .describe("Qué debe pensar o hacer la persona tras verla y cómo se nota en el indicador de su etapa."),
  llamadoAccion: z
    .string()
    .min(1)
    .describe("La acción exacta que se pide, posible en ese canal y coherente con la etapa y el trato de la marca."),
});

export const esquemaEsqueleto = z.object({
  filas: z.array(esquemaFilaCalendario).min(1).describe("Una fila por pieza, ordenadas por semana."),
});

export type FilaCalendario = z.infer<typeof esquemaFilaCalendario>;
export type Esqueleto = z.infer<typeof esquemaEsqueleto>;
