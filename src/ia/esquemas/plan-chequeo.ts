import { z } from "zod";

// Salida de la tarea plan.chequeo (RN-52): el chequeo semántico de una pieza.
// El código decide si la pieza se aprueba (src/dominio/chequeo.ts).

export const esquemaChequeo = z.object({
  hablaASuPersona: z
    .boolean()
    .describe("Verdadero si la pieza le habla a su buyer persona: sus necesidades, dolores u objeciones, y en su tono."),
  correspondeASuEtapa: z
    .boolean()
    .describe("Verdadero si la pieza hace lo que se busca en su etapa y su llamado a la acción es propio de esa etapa."),
  afirmacionesSinRespaldo: z
    .array(z.string().min(1))
    .describe(
      "Cada afirmación concreta de la pieza (cifra, precio, promoción, testimonio, resultado, característica) que " +
        "ni la ficha ni los datos de la marca respaldan, copiada de la pieza. Vacío si no hay.",
    ),
  comentario: z.string().describe("En una o dos frases, qué hay que corregir. Vacío si la pieza está bien."),
});

export type ChequeoIa = z.infer<typeof esquemaChequeo>;
