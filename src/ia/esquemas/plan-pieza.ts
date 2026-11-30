import { z } from "zod";

// Salida de las tareas plan.muestras (RN-49) y plan.piezas (RN-50): piezas
// redactadas (RN-51). Una parte común más los campos propios del tipo de
// formato. Se usa z.union (anyOf), no z.discriminatedUnion: Zod convierte
// esta última en oneOf, que la salida nativa de Anthropic no acepta.

const texto = (que: string) => z.string().min(1).describe(que);
const textos = (que: string) => z.array(z.string().min(1)).min(1).describe(`${que}. Al menos uno.`);

// RN-51: 6 tipos fijos. La IA ubica cada formato de la ficha en uno.
export const tiposFormato = ["CARRUSEL", "VIDEO", "IMAGEN", "TEXTO", "CORREO", "BLOG"] as const;
export type TipoFormato = (typeof tiposFormato)[number];

export const esquemaFormatoPieza = z
  .union([
    z.object({
      tipo: z.literal("CARRUSEL"),
      diapositivas: textos("Texto de cada diapositiva, en orden. La primera repite el gancho"),
    }),
    z.object({
      tipo: z.literal("VIDEO"),
      escenas: textos("Cada escena en orden: qué se ve y qué se dice"),
      duracionSegundos: z.number().int().describe("Duración total aproximada, en segundos."),
    }),
    z.object({
      tipo: z.literal("IMAGEN"),
      textoEnImagen: texto("Texto corto que va sobre la imagen."),
    }),
    z.object({ tipo: z.literal("TEXTO") }),
    z.object({
      tipo: z.literal("CORREO"),
      asunto: texto("Asunto del correo."),
      preencabezado: texto("Texto que se ve junto al asunto en la bandeja."),
    }),
    z.object({
      tipo: z.literal("BLOG"),
      titulo: texto("Título del artículo."),
      palabrasClave: textos("Palabras clave de búsqueda"),
      subtitulos: textos("Subtítulos del artículo, en orden"),
    }),
  ])
  .describe("Tipo de formato de la pieza y sus campos propios.");

export const esquemaPieza = z.object({
  ideaCentral: texto("La idea central de la pieza, en una frase."),
  gancho: texto("La primera línea: lo que hace que la persona se detenga."),
  cuerpo: texto(
    "El texto persuasivo de la pieza (en un blog, el brief: qué debe decir cada parte del artículo).",
  ),
  cta: texto("El llamado a la acción, tal como se publica."),
  hashtags: z.array(z.string().min(1)).describe("Hashtags con #. Vacío si el canal no los usa."),
  formato: esquemaFormatoPieza,
});

const fila = z.number().int().describe("El número de la fila, tal como aparece en el pedido.");

// RN-49: una pieza por cada fila del pedido (una por canal y formato).
export const esquemaMuestra = z.object({
  piezas: z
    .array(z.object({ fila, ...esquemaPieza.shape }))
    .min(1)
    .describe("Una pieza por cada fila del pedido."),
});

// RN-50 y RN-54: una pieza por cada fila del lote, con su origen.
export const esquemaLote = z.object({
  piezas: z
    .array(
      z.object({
        fila,
        ...esquemaPieza.shape,
        origen: z
          .array(z.string().min(1))
          .min(1)
          .describe("Claves exactas de los datos del negocio en que se apoya la pieza (ej.: estrategia.tonoMarca). Al menos una."),
      }),
    )
    .min(1)
    .describe("Una pieza por cada fila del pedido."),
});

export type FormatoPieza = z.infer<typeof esquemaFormatoPieza>;
export type Pieza = z.infer<typeof esquemaPieza>;
export type Muestra = z.infer<typeof esquemaMuestra>;
export type Lote = z.infer<typeof esquemaLote>;
