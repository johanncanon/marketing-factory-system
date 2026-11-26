import { z } from "zod";

// Salida de la tarea lab.ejemplo (rebanada 0c). Anthropic no acepta
// minItems/maxItems en la salida nativa: el proveedor los quita del esquema
// enviado y el AI SDK valida aquí con Zod. Si no llegan 3, es un error.
export const esquemaLabEjemplo = z.object({
  pregunta: z.string().describe("Una sola pregunta para el dueño del negocio."),
  sugerencias: z
    .array(z.string().describe("Una posible respuesta corta del dueño."))
    .length(3)
    .describe("Exactamente 3 posibles respuestas."),
});

export type SalidaLabEjemplo = z.infer<typeof esquemaLabEjemplo>;
