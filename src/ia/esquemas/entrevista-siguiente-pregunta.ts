import { z } from "zod";

// Salida de la tarea entrevista.siguientePregunta (RN-15). Las claves son un
// enum de las permitidas en este turno. Anthropic no acepta minItems/maxItems
// en la salida nativa: el proveedor los pasa a la descripción y el AI SDK
// valida aquí con Zod. Si no llegan 1 o 2 claves y 3 sugerencias, es error.
export function crearEsquemaSiguientePregunta(permitidas: readonly [string, ...string[]]) {
  return z.object({
    claves: z
      .array(z.enum(permitidas))
      .min(1)
      .max(2)
      .describe("1 o 2 claves de la lista de permitidas que pide la pregunta."),
    pregunta: z.string().min(1).describe("Una sola pregunta, de máximo 25 palabras."),
    sugerencias: z
      .array(z.string().min(1).describe("Respuesta posible del dueño, en primera persona."))
      .length(3)
      .describe("Exactamente 3 sugerencias."),
  });
}

export type SalidaSiguientePregunta = z.infer<ReturnType<typeof crearEsquemaSiguientePregunta>>;
