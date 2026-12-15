import { z } from "zod";

// Salida de las tareas plan.muestras (RN-49) y plan.piezas (RN-50): piezas
// redactadas (RN-51). Una parte común más los campos propios del tipo de
// formato. Se usa z.union (anyOf), no z.discriminatedUnion: Zod convierte
// esta última en oneOf, que la salida nativa de Anthropic no acepta.

const texto = (que: string) => z.string().min(1).describe(que);
const textos = (que: string) => z.array(z.string().min(1)).min(1).describe(`${que}. Al menos uno.`);

// RN-51: 7 tipos fijos. El tipo de cada pieza viene de su fila del calendario
// (src/dominio/piezas.ts valida que coincida). RN-63:
// cada campo se publica tal cual o alimenta una herramienta; los largos van en
// la descripción y src/dominio/extension.ts avisa si se salen.
export const tiposFormato = ["CARRUSEL", "VIDEO", "IMAGEN", "TEXTO", "CORREO", "BLOG", "PAGINA"] as const;
export type TipoFormato = (typeof tiposFormato)[number];

export const esquemaEscena = z.object({
  seVe: texto("Lo que se ve en la escena, hasta 12 palabras."),
  seDice: texto("Lo que se dice en la escena, tal como se graba."),
});

export const esquemaFormatoPieza = z
  .union([
    z.object({
      tipo: z.literal("CARRUSEL"),
      diapositivas: textos("De 5 a 10 diapositivas en orden, hasta 25 palabras cada una. La primera es el primer paso de la fórmula"),
    }),
    z.object({
      tipo: z.literal("VIDEO"),
      escenas: z
        .array(esquemaEscena)
        .min(1)
        .describe("Escenas en orden. La primera es el primer paso de la fórmula. Lo dicho, a unas 2,5 palabras por segundo."),
      duracionSegundos: z.number().int().describe("Duración total, de 20 a 60 segundos."),
    }),
    z.object({
      tipo: z.literal("IMAGEN"),
      titular: texto("Titular sobre la imagen, hasta 8 palabras."),
      apoyo: texto("Texto de apoyo sobre la imagen, hasta 15 palabras."),
      descripcionVisual: texto(
        "Qué se ve, la composición y el estilo, en 2 o 3 frases y hasta 40 palabras, para Canva o un generador de imágenes.",
      ),
    }),
    z.object({ tipo: z.literal("TEXTO") }),
    z.object({
      tipo: z.literal("CORREO"),
      asunto: texto("Asunto del correo, hasta 50 caracteres."),
      preencabezado: texto("Texto junto al asunto en la bandeja, de 40 a 90 caracteres."),
    }),
    z.object({
      tipo: z.literal("BLOG"),
      titulo: texto("Título del artículo, hasta 60 caracteres."),
      metaDescripcion: texto("Meta descripción para buscadores, hasta 155 caracteres."),
      palabrasClave: textos("Palabras clave de búsqueda"),
      subtitulos: textos("Los 4 subtítulos del borrador, en orden y escritos igual que en el cuerpo"),
    }),
    z.object({
      tipo: z.literal("PAGINA"),
      titular: texto("Titular de la página, hasta 10 palabras."),
      subtitulo: texto("Subtítulo, hasta 25 palabras."),
      secciones: textos("De 3 a 5 títulos de sección, en orden y escritos igual que en el cuerpo"),
    }),
  ])
  .describe("El tipo de la fila del pedido, con sus campos propios.");

// RN-51: sin idea central (el tema ya está en la fila). Las piezas guardadas
// con ideaCentral se siguen leyendo: Zod descarta la clave y se ignora.
export const esquemaPieza = z.object({
  gancho: texto("La primera línea, hasta 140 caracteres: el primer paso de la fórmula de la fila."),
  cuerpo: texto(
    "El texto que se publica. Continúa donde termina el gancho, sin repetir su idea ni su primera frase. En un blog, el borrador completo con sus subtítulos; en una página, el texto de cada sección con su título.",
  ),
  cta: texto("El llamado a la acción, tal como se publica."),
  hashtags: z
    .array(z.string().min(1))
    .describe("De 3 a 5 hashtags con #. Vacío si el canal no los usa, y siempre en blog, correo y página."),
  formato: esquemaFormatoPieza,
});

const fila = z.number().int().describe("El número de la fila, tal como aparece en el pedido.");

// RN-49 y RN-55: voz y tono de marca del proyecto. Cada campo dice de qué dato sale;
// si no hay dato que lo respalde, el texto es "sin dato" y el origen va vacío.
const origen = z
  .array(z.string().min(1))
  .describe(
    'Claves exactas de los datos de la marca en que se apoya (ej.: estrategia.tonoMarca), o "ficha". Vacío solo si el texto es "sin dato".',
  );

const conOrigen = (que: string) => z.object({ texto: texto(que), origen });

const eje = (polos: string) =>
  z
    .object({
      posicion: z.number().int().min(1).max(5).describe(`Posición entre ${polos}.`),
      explicacion: texto("Por qué la marca está en esa posición, con las palabras del dueño."),
      origen,
    })
    .describe(`Eje ${polos}.`);

export const esquemaVozTonoMarca = z.object({
  personalidad: z
    .array(
      z.object({
        es: texto("Lo que la marca es (ej.: experta)."),
        noEs: texto("El exceso que evita (ej.: académica)."),
        origen,
      }),
    )
    .min(3)
    .max(4)
    .describe('De 3 a 4 pares "es / no es".'),
  ejesTono: z.object({
    formalCasual: eje("1 = formal y 5 = casual"),
    serioDivertido: eje("1 = serio y 5 = divertido"),
    respetuosoIrreverente: eje("1 = respetuoso y 5 = irreverente"),
    sobrioEntusiasta: eje("1 = sobrio y 5 = entusiasta"),
  }),
  personaGramatical: z
    .object({
      valor: z.enum(["YO", "NOSOTROS"]).describe("Si la marca habla como una persona o como un equipo."),
      origen,
    })
    .describe('"yo" o "nosotros", según quién es el negocio.'),
  ritmo: conOrigen("Largo de frases y párrafos."),
  tecnicismos: conOrigen("Cómo se explica un término del oficio."),
  metaforas: conOrigen("De qué mundo salen las metáforas."),
  posturas: z
    .array(conOrigen("Algo que la marca defiende (ej.: criterio, no moda)."))
    .min(1)
    .describe("Lo que la marca defiende. Al menos una; si no hay datos, una sola con \"sin dato\"."),
  premium: conOrigen("Qué significa calidad para esta marca y su público."),
  ajustePorPersona: z
    .array(
      z.object({
        persona: texto("Nombre exacto de la buyer persona."),
        ajuste: texto("Cómo cambia el tono para esta buyer persona."),
        origen,
      }),
    )
    .min(1)
    .describe("Un ajuste por cada buyer persona."),
  prohibido: textos("Frases de relleno de marketing y frases donde la marca habla de sí misma"),
});

const piezasMuestra = z
  .array(z.object({ fila, ...esquemaPieza.shape }))
  .min(1)
  .describe("Una pieza por cada fila del pedido.");

// RN-49: salida de la segunda llamada de la muestra (plan.muestras). La voz y
// tono de marca sale antes, en su propia llamada (plan.vozTonoMarca): juntas,
// el esquema era demasiado grande para la API.
export const esquemaPiezasMuestra = z.object({ piezas: piezasMuestra });

// RN-49: la muestra que se guarda: la voz y tono de marca y una pieza por cada
// fila del pedido (una por canal y formato).
export const esquemaMuestra = z.object({
  vozTonoMarca: esquemaVozTonoMarca,
  piezas: piezasMuestra,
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

export type VozTonoMarca = z.infer<typeof esquemaVozTonoMarca>;
export type FormatoPieza = z.infer<typeof esquemaFormatoPieza>;
export type Escena = z.infer<typeof esquemaEscena>;
export type Pieza = z.infer<typeof esquemaPieza>;
export type Muestra = z.infer<typeof esquemaMuestra>;
export type PiezasMuestra = z.infer<typeof esquemaPiezasMuestra>;
export type Lote = z.infer<typeof esquemaLote>;
