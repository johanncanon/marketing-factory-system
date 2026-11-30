import { z } from "zod";
import { esquemaEtapaRace } from "@/src/dominio/tipos";

// Salida de la tarea plan.embudo (RN-45 y RN-48). Anthropic no acepta
// minItems/maxItems en la salida nativa: Zod valida la cantidad aquí y el
// resto de las reglas las revisa src/dominio/embudo.ts.

export const esquemaEtapaEmbudo = z.object({
  etapa: esquemaEtapaRace,
  semanaInicio: z.number().int().describe("Semana en que empieza la etapa (la primera es 1)."),
  semanaFin: z.number().int().describe("Última semana de la etapa."),
  peso: z.number().int().describe("Porcentaje del esfuerzo del plan; los 4 pesos suman 100."),
  queSeBusca: z.string().min(1).describe("Qué se busca lograr en la etapa, en una o dos frases."),
  pilares: z
    .array(z.string().min(1))
    .min(1)
    .describe("Pilares de la ficha que usa la etapa, escritos igual que en la ficha."),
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

export type EtapaEmbudo = z.infer<typeof esquemaEtapaEmbudo>;
export type Embudo = z.infer<typeof esquemaEmbudo>;
