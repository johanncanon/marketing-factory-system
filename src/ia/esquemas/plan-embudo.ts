import { z } from "zod";
import { esquemaEtapaRace } from "@/src/dominio/tipos";

// Salida de la tarea plan.embudo (RN-45 y RN-48). Anthropic no acepta
// minItems/maxItems en la salida nativa: Zod valida la cantidad aquí y el
// resto de las reglas las revisa src/dominio/embudo.ts.

// RN-45 y RN-59: lo que se busca en la etapa, por partes y escrito directo.
// La función fija de la etapa en RACE no va aquí: sale del código.
const parte = (que: string) => z.string().trim().min(1).describe(que);

export const esquemaQueSeBusca = z.object({
  titulo: parte(
    "Lo que logra esta etapa para este negocio, de 6 a 12 palabras, empezando con un verbo en infinitivo (ej.: \"Darse a conocer como…\").",
  ),
  aQuien: parte("Qué buyer personas y en qué momento de su decisión están, en una frase directa."),
  piensan: parte("La idea que se llevan al terminar la etapa, como la pensarían ellos, entre comillas."),
  hacen: parte("La acción concreta que hacen al terminar la etapa y que mide el indicador, con sujeto y verbo primero."),
  mensajeCentral: parte("La idea que repiten las piezas de la etapa, nombrando la oferta del negocio."),
});

export const esquemaEtapaEmbudo = z.object({
  etapa: esquemaEtapaRace,
  semanaInicio: z.number().int().describe("Semana en que empieza la etapa (la primera es 1)."),
  semanaFin: z.number().int().describe("Última semana de la etapa."),
  peso: z.number().int().describe("Porcentaje del esfuerzo del plan; los 4 pesos suman 100."),
  queSeBusca: esquemaQueSeBusca,
  // RN-64: los dolores que ataca la etapa. Los pilares son el ángulo desde el
  // que se habla de ellos.
  dolores: z
    .array(z.string().min(1))
    .min(1)
    .describe(
      "Dolores que ataca la etapa: dolores de las buyer personas, copiados exactamente igual (no necesidades ni objeciones). Al menos uno.",
    ),
  pilares: z
    .array(z.string().min(1))
    .min(1)
    .describe("Pilares de la ficha que usa la etapa, escritos igual que en la ficha: el ángulo desde el que habla de sus dolores."),
  indicador: z.object({
    nombre: z.string().min(1).describe("Qué se mide (ej.: mensajes recibidos)."),
    meta: z.string().min(1).describe("Meta de la etapa, tomada de Objetivos."),
    herramienta: z.string().min(1).describe("Dónde se mide, tomada de Control."),
    frecuenciaRevision: z.string().min(1).describe("Cada cuánto se revisa, tomada de Control."),
  }),
});

export const esquemaEmbudo = z.object({
  etapas: z.array(esquemaEtapaEmbudo).length(4).describe("Exactamente 4 etapas, en el orden de RACE."),
});

export type QueSeBusca = z.infer<typeof esquemaQueSeBusca>;
export type EtapaEmbudo = z.infer<typeof esquemaEtapaEmbudo>;
export type Embudo = z.infer<typeof esquemaEmbudo>;
