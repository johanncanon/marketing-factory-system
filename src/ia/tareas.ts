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
  // Rebanada 9c (RN-66): se genera por tramos (una etapa por llamada), mucho
  // más corto que las 105 filas de antes, que llegaron a usar 57.000.
  "plan.esqueleto": { modelo: "claude-sonnet-5-5", esfuerzo: "high", maxTokens: 48000 },
  // Rebanada 8 (RN-49): la muestra se genera en dos llamadas de Opus, porque
  // en una sola el esquema era tan grande que la API no lo compilaba. Son
  // pocas llamadas por proyecto y fijan el estándar. Primero la voz y tono de
  // marca; después una pieza completa por canal y formato, que la ejemplifica.
  "plan.vozTonoMarca": { modelo: "claude-opus-5-5", esfuerzo: "high", maxTokens: 8000 },
  // Rebanada 9 (RN-63): el blog va como borrador completo (700 a 900
  // palabras), así que la salida es más larga.
  "plan.muestras": { modelo: "claude-opus-5-5", esfuerzo: "high", maxTokens: 32000 },
  // RN-50: una llamada por mes, con unas 12 a 16 piezas completas. Haiku 5.5
  // admite 128.000 de salida. Rebanada 9b: el blog y la página van completos
  // (RN-63) y con 32.000 un mes de 12 piezas llegó cortado.
  "plan.piezas": { modelo: "claude-haiku-5-5", esfuerzo: "medium", maxTokens: 64000 },
  // RN-52: el chequeo semántico pide criterio (persona, etapa, respaldo), así
  // que lo hace un modelo más capaz que el que redacta. El esfuerzo medio
  // razona más: se deja margen para que el JSON no llegue cortado.
  "plan.chequeo": { modelo: "claude-sonnet-5-5", esfuerzo: "medium", maxTokens: 4000 },
  // RN-53: reescribe una pieza completa y razona a esfuerzo medio.
  "plan.reescritura": { modelo: "claude-sonnet-5-5", esfuerzo: "medium", maxTokens: 8000 },

  // Solo para el laboratorio (rebanada 0c). El esfuerzo se elige en pantalla;
  // este es el valor por defecto.
  "lab.ejemplo": { modelo: "claude-sonnet-5-5", esfuerzo: "low", maxTokens: 2000 },

  // Solo para `npm run probar:ia` (RT-14): una tarea mínima por modelo.
  "prueba.haiku": { modelo: "claude-haiku-5-5", esfuerzo: "low", maxTokens: 1000 },
  "prueba.sonnet": { modelo: "claude-sonnet-5-5", esfuerzo: "low", maxTokens: 1000 },
  "prueba.opus": { modelo: "claude-opus-5-5", esfuerzo: "low", maxTokens: 1000 },
} as const satisfies Record<string, ConfigTarea>;

export type IdTarea = keyof typeof tareas;
