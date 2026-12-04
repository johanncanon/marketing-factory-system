import { z } from "zod";

// Salida de la tarea plan.ficha (RN-42). Anthropic no acepta minItems en la
// salida nativa: el proveedor lo pasa a la descripción y Zod valida aquí.

const vinetas = (que: string) =>
  z.array(z.string().min(1)).describe(`Viñetas precisas, en lenguaje llano, con ${que}. Conserva nombres, cifras y palabras del dueño.`);

const lista = (que: string) =>
  z
    .array(z.string().min(1).describe("Nombre corto, de 1 a 4 palabras."))
    .min(1)
    .describe(`${que}. Al menos uno.`);

export const esquemaFicha = z.object({
  secciones: z.object({
    situacion: vinetas("el negocio, su oferta, sus clientes, su competencia y sus canales actuales"),
    objetivos: vinetas("la meta principal, el plazo, la etapa prioritaria y la meta de cada etapa"),
    estrategia: vinetas("el público, la propuesta de valor, el tono y el trato de la marca y qué evitar"),
    tactica: vinetas("los canales, el presupuesto, quién produce, las horas y los formatos"),
    accion: vinetas("la fecha de inicio, la frecuencia, quién aprueba y las fechas especiales"),
    control: vinetas("qué mide hoy, con qué herramientas y cada cuánto revisará"),
  }),
  supuestos: z
    .array(z.string().min(1))
    .describe("Cada línea \"Supuesto: …\" de los propósitos, sin el prefijo. Vacío si no hay."),
  pendientes: z
    .array(z.string().min(1))
    .describe("Cada dato de las líneas \"Pendiente: …\" de los propósitos. Vacío si no hay."),
  pilares: lista("Pilares de contenido: temas de los que el negocio puede hablar siempre"),
  canales: lista("Canales o redes donde publicará el plan"),
  formatos: lista("Formatos de contenido que puede producir"),
  // RN-64: de 4 a 8 dolores, hipótesis coherentes que parten de lo que dijo
  // el dueño. Anthropic no acepta minItems/maxItems: Zod valida aquí.
  dolores: z
    .array(z.string().trim().min(1).describe("Un dolor en una frase corta, desde el lado del cliente."))
    .min(4)
    .max(8)
    .describe("De 4 a 8 dolores de los clientes, los más reales del negocio."),
});

export type Ficha = z.infer<typeof esquemaFicha>;
