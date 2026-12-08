import type { EstadoPieza } from "./piezas";

// Reglas del chequeo y la reescritura de piezas (rebanada 5, RN-51 a RN-53)
// como funciones puras.

type PiezaMinima = {
  ideaCentral: string;
  gancho: string;
  cuerpo: string;
  cta: string;
  hashtags: string[];
  formato: { tipo: string } & Record<string, unknown>;
};

// RN-51: campos propios de cada tipo de formato. Rebanada 9 (RN-63): IMAGEN
// lleva titular, apoyo y descripción visual; el blog, meta descripción; entra
// PAGINA, y cada escena del video separa lo que se ve y lo que se dice.
const camposPorTipo: Record<string, string[]> = {
  CARRUSEL: ["diapositivas"],
  VIDEO: ["escenas", "duracionSegundos"],
  IMAGEN: ["titular", "apoyo", "descripcionVisual"],
  TEXTO: [],
  CORREO: ["asunto", "preencabezado"],
  BLOG: ["titulo", "metaDescripcion", "palabrasClave", "subtitulos"],
  PAGINA: ["titular", "subtitulo", "secciones"],
};

const partesComunes = [
  ["ideaCentral", "La idea central"],
  ["gancho", "El gancho"],
  ["cuerpo", "El cuerpo"],
  ["cta", "El CTA"],
] as const;

const vacio = (texto: string) => texto.trim() === "";

// Un elemento de una lista: un texto, o un objeto de textos (una escena).
function elementoVacio(x: unknown): boolean {
  if (typeof x === "string") return vacio(x);
  if (x !== null && typeof x === "object") {
    const valores = Object.values(x);
    return valores.length === 0 || valores.some((v) => typeof v !== "string" || vacio(v));
  }
  return true;
}

function revisarCampo(tipo: string, campo: string, valor: unknown): string[] {
  if (valor === undefined || valor === null) return [`Falta el campo ${campo} del formato ${tipo}.`];
  if (typeof valor === "string") return vacio(valor) ? [`El campo ${campo} del formato ${tipo} está vacío.`] : [];
  if (Array.isArray(valor)) {
    if (valor.length === 0) return [`El campo ${campo} del formato ${tipo} está vacío.`];
    return valor.some(elementoVacio)
      ? [`El campo ${campo} del formato ${tipo} tiene elementos vacíos.`]
      : [];
  }
  if (typeof valor === "number") return valor > 0 ? [] : ["La duración del video debe ser mayor que 0."];
  return [`El campo ${campo} del formato ${tipo} no es válido.`];
}

// RN-51 y RN-52: el chequeo estructural lo hace el código. Revisa que las
// partes comunes y los campos del tipo no estén vacíos y que los hashtags
// estén bien escritos. Devuelve los problemas; vacío si cumple.
export function chequearEstructura(pieza: PiezaMinima): string[] {
  const problemas: string[] = partesComunes.flatMap(([campo, nombre]) =>
    vacio(pieza[campo]) ? [`${nombre} está vacío.`] : [],
  );
  for (const h of pieza.hashtags) {
    if (!/^#\S+$/.test(h)) problemas.push(`El hashtag "${h}" debe empezar con # y no tener espacios.`);
  }
  const { tipo } = pieza.formato;
  const campos = camposPorTipo[tipo];
  if (!campos) return [...problemas, `El tipo de formato ${tipo} no existe.`];
  for (const campo of campos) problemas.push(...revisarCampo(tipo, campo, pieza.formato[campo]));
  return problemas;
}

// Lo que responde la IA en el chequeo semántico (RN-52).
export type ChequeoSemantico = {
  hablaASuPersona: boolean;
  correspondeASuEtapa: boolean;
  afirmacionesSinRespaldo: string[];
  comentario: string;
};

// RN-52: una pieza se aprueba si pasa la estructura y el contenido. Los
// problemas quedan en texto legible para el consultor y para la reescritura.
export function resultadoChequeo(
  estructurales: string[],
  semantico: ChequeoSemantico,
): { aprobado: boolean; problemas: string[] } {
  const problemas = [...estructurales];
  if (!semantico.hablaASuPersona) problemas.push("No le habla a su buyer persona.");
  if (!semantico.correspondeASuEtapa) problemas.push("No corresponde a su etapa.");
  for (const a of semantico.afirmacionesSinRespaldo) {
    problemas.push(`Afirma algo que no está respaldado: ${a.replace(/\.$/, "")}.`);
  }
  if (problemas.length > 0 && !vacio(semantico.comentario)) {
    problemas.push(`Comentario del revisor: ${semantico.comentario}`);
  }
  return { aprobado: problemas.length === 0, problemas };
}

// RN-53: como máximo una reescritura por pieza.
export const MAX_REESCRITURAS = 1;

// RN-53: qué sigue tras un chequeo.
export function estadoTrasChequeo(
  aprobado: boolean,
  intentosReescritura: number,
): "APROBADA" | "REESCRIBIR" | "REVISION_HUMANA" {
  if (aprobado) return "APROBADA";
  return intentosReescritura < MAX_REESCRITURAS ? "REESCRIBIR" : "REVISION_HUMANA";
}

// RN-52: se revisan las piezas redactadas del mes que aún no se chequearon.
export function piezasPorRevisar(
  piezas: { indiceFila: number; mes: number; estado: EstadoPieza }[],
  mes: number,
): number[] {
  return piezas.filter((p) => p.mes === mes && p.estado === "REDACTADA").map((p) => p.indiceFila);
}
