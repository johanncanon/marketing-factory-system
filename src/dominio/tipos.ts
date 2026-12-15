import { z } from "zod";

// Tipos y esquemas Zod del dominio (rebanada 1a). Los tipos salen de los
// esquemas con z.infer, para no escribirlos dos veces.

export const fases = [
  "SITUACION",
  "OBJETIVOS",
  "ESTRATEGIA",
  "TACTICA",
  "ACCION",
  "CONTROL",
  "REPASO",
] as const;
export const esquemaFase = z.enum(fases);
export type Fase = z.infer<typeof esquemaFase>;

export const esquemaEtapaRace = z.enum(["ALCANCE", "INTERACCION", "CONVERSION", "FIDELIZACION"]);
export type EtapaRace = z.infer<typeof esquemaEtapaRace>;

// RN-67: intención de una pieza (Content Marketing Matrix de Smart Insights)
// y fórmula de copy. Cuáles valen en cada etapa lo dice src/config/intencion.ts.
export const esquemaIntencion = z.enum(["ENTRETENER", "EDUCAR", "INSPIRAR", "CONVENCER"]);
export type Intencion = z.infer<typeof esquemaIntencion>;

export const esquemaFormula = z.enum(["PAS", "BAB", "AIDA", "FAB"]);
export type Formula = z.infer<typeof esquemaFormula>;

// Estados de un dato estructurado (no confundir con los de una casilla).
export const estadosDato = ["RESPONDIDO", "DESCONOCIDO", "NO_APLICA", "SUPUESTO"] as const;
export const esquemaEstadoDato = z.enum(estadosDato);
export type EstadoDato = z.infer<typeof esquemaEstadoDato>;

// RN-05: trato con el dueño durante la entrevista.
export const esquemaTratoEntrevista = z.enum(["USTED", "TU"]);
export type TratoEntrevista = z.infer<typeof esquemaTratoEntrevista>;

// --- Tipos de valor ---------------------------------------------------------

export const tiposValor = ["texto", "lista", "cantidad", "opcion"] as const;
export const esquemaTipoValor = z.enum(tiposValor);
export type TipoValor = z.infer<typeof esquemaTipoValor>;

export const esquemaValorTexto = z.string().trim().min(1);
export const esquemaValorLista = z.array(z.string().trim().min(1)).min(1);
// Una cifra exacta usa el mismo valor en min y max. "Más de 200" es max null.
export const esquemaValorCantidad = z
  .object({ min: z.number(), max: z.number().nullable() })
  .refine((c) => c.max === null || c.min <= c.max, "min no puede ser mayor que max");
export const esquemaValorOpcion = z.string().min(1);

export type ValorCantidad = z.infer<typeof esquemaValorCantidad>;
export type ValorDato = string | string[] | ValorCantidad;

// --- Catálogo de datos (contrato de datos) ----------------------------------

export const esquemaClaveCatalogo = z
  .object({
    clave: z.string().regex(/^[a-z]+\.[a-zA-Z]+$/),
    fase: esquemaFase,
    // Las claves sin tema (ej. observaciones) no cuentan para la cobertura.
    tema: z.string().min(1).nullable(),
    tipo: esquemaTipoValor,
    unidad: z.string().min(1).nullable(),
    opciones: z.array(z.string().min(1)).nullable(),
    obligatoria: z.boolean(),
    // RN-20: la clave aplica salvo que `clave` valga exactamente `distintoDe`.
    condicion: z.object({ clave: z.string(), distintoDe: z.string() }).nullable(),
    naturaleza: z.enum(["HECHO", "DECISION"]),
    casillas: z.array(z.union([esquemaEtapaRace, z.literal("GENERAL")])).min(1),
    capas: z.array(z.string().min(1)).min(1),
    descripcion: z.string().min(1),
  })
  .refine((c) => (c.tipo === "opcion") === (c.opciones !== null), {
    message: "Solo las claves de tipo opcion llevan opciones",
  });
export type ClaveCatalogo = z.infer<typeof esquemaClaveCatalogo>;

export const esquemaCatalogoDatos = z.array(esquemaClaveCatalogo).min(1);
export type CatalogoDatos = z.infer<typeof esquemaCatalogoDatos>;

// --- Guion de una fase ------------------------------------------------------

export const esquemaGuionFase = z.object({
  fase: esquemaFase,
  propositoGuion: z.string().min(1),
  maxTurnos: z.number().int().positive(),
  maxRepreguntas: z.number().int().nonnegative(),
  // RN-14: la primera pregunta es fija y no usa IA.
  primeraPregunta: z.object({
    clave: z.string(),
    textos: z.object({ USTED: z.string().min(1), TU: z.string().min(1) }),
    sugerencias: z.array(z.string().min(1)).length(3),
  }),
  temas: z
    .array(
      z.object({
        id: z.string().min(1),
        nombreVisible: z.string().min(1),
        guia: z.string().min(1),
      }),
    )
    .min(1),
  // RN-04: palabras que no pueden aparecer en preguntas ni sugerencias.
  jergaProhibida: z.array(z.string().min(1)),
});
export type GuionFase = z.infer<typeof esquemaGuionFase>;

// --- Datos estructurados ----------------------------------------------------

// Un dato tal como lo propone el extractor o el código (antes de guardarse).
export type DatoNuevo = {
  clave: string;
  estado: EstadoDato;
  valor: ValorDato | null;
  cita: string;
  // RN-22: solo verdadero cuando la respuesta muestra duda.
  tentativo: boolean;
};

// Un dato ya guardado. `creadoEn` ordena el historial.
export type DatoGuardado = DatoNuevo & {
  id: string;
  mensajeOrigenId: string;
  creadoEn: Date;
};
