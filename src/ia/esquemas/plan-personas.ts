import { z } from "zod";

// Salida de la tarea plan.personas (RN-57 y RN-58). Cada buyer persona es un
// arquetipo de un grupo de compradores, no una persona real: las
// descripciones hablan del grupo en plural. Lo que la ficha no respalda dice
// "sin dato". Anthropic no acepta minItems/maxItems en la salida nativa: el
// proveedor los pasa a la descripción y Zod valida aquí. Si no llegan entre 1
// y 3, es error.

const texto = (que: string) => z.string().min(1).describe(que);
const textos = (que: string) => z.array(z.string().min(1)).min(1).describe(`${que}. Al menos uno.`);

export const esquemaPersona = z.object({
  nombre: texto(
    "Etiqueta corta del grupo, de 3 a 7 palabras: quiénes son y su situación, sin artículo inicial ni nombre propio (ej.: \"Cafeterías de barrio que abren segundo local\").",
  ),
  perfil: texto("Generalidades del grupo en 2 o 3 frases: quiénes lo forman, su rol o tamaño, su sector o lugar y su situación."),
  disparador: texto('Qué hace que el grupo busque una solución ahora, como una situación concreta ("cuando…"), o "sin dato".'),
  necesidades: textos("El resultado que el grupo quiere lograr"),
  // RN-64: los dolores de la ficha que vive el grupo, con su redacción.
  dolores: textos("Los dolores de la ficha que vive este grupo, ajustados a su forma de vivirlos"),
  objeciones: textos("Lo que frena al grupo para comprarle a este negocio, como lo pensarían"),
  criteriosDecision: textos('Cómo comparan opciones y eligen (qué miran primero y contra qué alternativas), o "sin dato"'),
  canales: textos("Canales de la ficha donde está este grupo"),
  tono: texto(
    "Cómo modular la voz de la marca para este grupo: temperatura, nivel técnico y qué le da confianza. No son palabras para insertar.",
  ),
});

export const esquemaPersonas = z.object({
  personas: z.array(esquemaPersona).min(1).max(3).describe("Entre 1 y 3 buyer personas."),
});

export type Persona = z.infer<typeof esquemaPersona>;
export type Personas = z.infer<typeof esquemaPersonas>;
