import { z } from "zod";

// Salida de la tarea entrevista.extraer (RN-22). La clave es un enum con las
// claves del catálogo: la IA no puede inventar claves. El tipo exacto del
// valor según la clave lo revisa el dominio (valorValido) después.
export function crearEsquemaExtraer(claves: readonly [string, ...string[]]) {
  return z.object({
    datos: z
      .array(
        z.object({
          clave: z.enum(claves).describe("Clave del catálogo."),
          estado: z
            .enum(["RESPONDIDO", "DESCONOCIDO", "NO_APLICA"])
            .describe("RESPONDIDO si lo dijo; DESCONOCIDO si no lo sabe; NO_APLICA si dice que no aplica."),
          valor: z
            .union([
              z.string(),
              z.array(z.string()),
              z.object({ min: z.number(), max: z.number().nullable() }),
              z.null(),
            ])
            .describe("Según el tipo de la clave. null si el estado no es RESPONDIDO."),
          cita: z.string().describe("Fragmento literal de la respuesta que respalda el dato."),
          tentativo: z
            .boolean()
            .describe("true solo si el dueño muestra duda sobre este dato; si no, false."),
        }),
      )
      .describe("Solo lo que la respuesta dice. Lista vacía si no dice nada del catálogo."),
  });
}

export type SalidaExtraer = z.infer<ReturnType<typeof crearEsquemaExtraer>>;
