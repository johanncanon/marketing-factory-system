import { z } from "zod";

// Salida de la tarea plan.personas (RN-57). Cada buyer persona es un
// arquetipo, no una persona real. Anthropic no acepta
// minItems/maxItems en la salida nativa: el proveedor los pasa a la
// descripción y Zod valida aquí. Si no llegan entre 1 y 3, es error.

const textos = (que: string) => z.array(z.string().min(1)).min(1).describe(`${que}. Al menos uno.`);

export const esquemaPersona = z.object({
  nombre: z
    .string()
    .min(1)
    .describe("Etiqueta del arquetipo: el segmento y su situación, sin nombre propio (ej.: \"El dueño que abre su segundo local\")."),
  descripcion: z.string().min(1).describe("Quiénes forman este grupo, su situación y qué los frena, en 2 o 3 frases."),
  necesidades: textos("Lo que necesita resolver"),
  dolores: textos("Lo que le molesta o le preocupa hoy"),
  objeciones: textos("Por qué dudaría en comprarle a este negocio"),
  canales: textos("Canales de la ficha donde se la puede encontrar"),
  tono: z.string().min(1).describe("Cómo hay que hablarle, en una frase."),
});

export const esquemaPersonas = z.object({
  personas: z.array(esquemaPersona).min(1).max(3).describe("Entre 1 y 3 buyer personas."),
});

export type Persona = z.infer<typeof esquemaPersona>;
export type Personas = z.infer<typeof esquemaPersonas>;
