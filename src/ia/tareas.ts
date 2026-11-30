import "server-only";
import type { IdModelo } from "./precios";

// RN-70: cada tarea fija modelo, esfuerzo y máximo de tokens. Cambiar el
// modelo de una tarea es cambiar una línea de esta tabla (RT-10).
// Son valores iniciales (Supuesto): se ajustarán con los datos de LlamadaIa.
// maxTokens cubre razonamiento más texto, así que deja margen.

export type Esfuerzo = "low" | "medium" | "high";

export type ConfigTarea = {
  modelo: IdModelo;
  esfuerzo: Esfuerzo;
  maxTokens: number;
};

export const tareas = {
  "entrevista.extraer": { modelo: "claude-haiku-5-5", esfuerzo: "low", maxTokens: 2000 },
  "entrevista.siguientePregunta": { modelo: "claude-sonnet-5-5", esfuerzo: "low", maxTokens: 2000 },
  "fase.propositoRefinado": { modelo: "claude-sonnet-5-5", esfuerzo: "medium", maxTokens: 4000 },
  "plan.ficha": { modelo: "claude-sonnet-5-5", esfuerzo: "high", maxTokens: 8000 },
  "plan.personas": { modelo: "claude-sonnet-5-5", esfuerzo: "high", maxTokens: 8000 },
  "plan.embudo": { modelo: "claude-sonnet-5-5", esfuerzo: "high", maxTokens: 8000 },
  // Rebanada 4: el tema de cada fila es la orden de trabajo del redactor, así
  // que es planeación (esfuerzo alto). Su JSON es largo (105 filas con temas
  // ricos ≈ 15.000 tokens) más el razonamiento; Sonnet 5.5 admite 128.000.
  "plan.esqueleto": { modelo: "claude-sonnet-5-5", esfuerzo: "high", maxTokens: 48000 },
  "plan.muestras": { modelo: "claude-sonnet-5-5", esfuerzo: "high", maxTokens: 8000 },
  "plan.piezas": { modelo: "claude-haiku-5-5", esfuerzo: "medium", maxTokens: 8000 },
  "plan.chequeo": { modelo: "claude-haiku-5-5", esfuerzo: "low", maxTokens: 2000 },
  "plan.reescritura": { modelo: "claude-sonnet-5-5", esfuerzo: "medium", maxTokens: 4000 },

  // Solo para el laboratorio (rebanada 0c). El esfuerzo se elige en pantalla;
  // este es el valor por defecto.
  "lab.ejemplo": { modelo: "claude-sonnet-5-5", esfuerzo: "low", maxTokens: 2000 },

  // Solo para `npm run probar:ia` (RT-14): una tarea mínima por modelo.
  "prueba.haiku": { modelo: "claude-haiku-5-5", esfuerzo: "low", maxTokens: 1000 },
  "prueba.sonnet": { modelo: "claude-sonnet-5-5", esfuerzo: "low", maxTokens: 1000 },
  "prueba.opus": { modelo: "claude-opus-5-5", esfuerzo: "low", maxTokens: 1000 },
} as const satisfies Record<string, ConfigTarea>;

export type IdTarea = keyof typeof tareas;
