import { normalizar } from "./embudo";
import { normalizarTexto } from "./entrevista";
import type { EstadosCapas } from "./plan";

// Reglas de la muestra y de la redacción de piezas (rebanada 5) como
// funciones puras. RN-66: las filas se identifican por su índice fijo en la
// grilla del calendario (empieza en 0); en los mensajes se muestran desde 1.

export type EstadoPieza = "REDACTADA" | "APROBADA" | "REVISION_HUMANA" | "DESACTUALIZADA";

type FilaMinima = { indice: number; semana: number; canal: string; formato: string };

const numeroFila = (indice: number) => indice + 1;

// RN-54 y RN-55 (nota 8): además de la ficha, el redactor recibe estos datos
// originales de la entrevista, con sus citas. El origen de cada pieza se
// elige entre ellos.
export const clavesPaqueteRedactor = [
  "estrategia.tonoMarca",
  "estrategia.tratoMarca",
  "estrategia.queEvitar",
  "estrategia.propuestaValor",
  "situacion.productos",
  "situacion.productoEstrella",
] as const;

// RN-49: la muestra tiene una pieza por cada combinación de canal y formato
// del calendario. Devuelve el índice de la primera fila de cada una.
export function combinacionesMuestra(filas: FilaMinima[]): number[] {
  const vistas = new Set<string>();
  const indices: number[] = [];
  for (const f of filas) {
    const clave = `${normalizar(f.canal)}|${normalizar(f.formato)}`;
    if (vistas.has(clave)) continue;
    vistas.add(clave);
    indices.push(f.indice);
  }
  return indices;
}

// Una pieza por fila pedida, sin repetidas ni sobrantes. Vacío si cumple.
function revisarFilas(recibidas: number[], pedidas: number[], sobrante: string): string[] {
  const problemas = pedidas
    .filter((i) => !recibidas.includes(i))
    .map((i) => `Falta la pieza de la fila ${numeroFila(i)}.`);
  const vistas = new Set<number>();
  for (const i of recibidas) {
    if (!pedidas.includes(i)) problemas.push(`La fila ${numeroFila(i)} ${sobrante}.`);
    else if (vistas.has(i)) problemas.push(`La fila ${numeroFila(i)} está repetida.`);
    vistas.add(i);
  }
  return problemas;
}

// RN-49: devuelve los problemas de la muestra; vacío si es válida.
export function validarMuestra(indicesMuestra: number[], combinaciones: number[]): string[] {
  return revisarFilas(indicesMuestra, combinaciones, "no es de la muestra");
}

// --- Voz y tono de marca (rebanada 8) ------------------------------------------------

// RN-49: texto de un campo de la voz y tono de marca que no tiene datos que lo respalden.
export const SIN_DATO = "sin dato";

export function esSinDato(texto: string): boolean {
  return normalizarTexto(texto).replace(/[.\s]+$/, "") === SIN_DATO;
}

type ConOrigen = { origen: string[] };
type TextoConOrigen = ConOrigen & { texto: string };

// Lo mínimo de la voz y tono de marca que revisan estas reglas.
export type VozTonoMarcaMinima = {
  personalidad: (ConOrigen & { es: string })[];
  ejesTono: Record<string, ConOrigen & { explicacion: string }>;
  personaGramatical: ConOrigen;
  ritmo: TextoConOrigen;
  tecnicismos: TextoConOrigen;
  metaforas: TextoConOrigen;
  posturas: TextoConOrigen[];
  premium: TextoConOrigen;
  ajustePorPersona: (ConOrigen & { persona: string; ajuste: string })[];
};

// RN-49 y RN-55: devuelve los problemas de la voz y tono de marca; vacío si es
// válida. Cada campo con dato dice de qué dato sale (claves del paquete o
// "ficha"), y hay un ajuste por cada buyer persona, sin repetidas ni ajenas.
export function problemasVozTonoMarca(voz: VozTonoMarcaMinima, clavesValidas: string[], nombresPersonas: string[]): string[] {
  const campos: { nombre: string; texto: string | null; origen: string[] }[] = [
    ...voz.personalidad.map((p, i) => ({ nombre: `personalidad ${i + 1}`, texto: p.es, origen: p.origen })),
    ...Object.entries(voz.ejesTono).map(([nombre, e]) => ({ nombre, texto: e.explicacion, origen: e.origen })),
    { nombre: "personaGramatical", texto: null, origen: voz.personaGramatical.origen },
    { nombre: "ritmo", ...voz.ritmo },
    { nombre: "tecnicismos", ...voz.tecnicismos },
    { nombre: "metaforas", ...voz.metaforas },
    ...voz.posturas.map((p, i) => ({ nombre: `postura ${i + 1}`, ...p })),
    { nombre: "premium", ...voz.premium },
    ...voz.ajustePorPersona.map((a) => ({ nombre: `ajuste de «${a.persona.trim()}»`, texto: a.ajuste, origen: a.origen })),
  ];

  const problemas: string[] = [];
  for (const c of campos) {
    if (c.texto !== null && esSinDato(c.texto)) continue;
    if (c.origen.length === 0) {
      problemas.push(`La voz y tono de marca no dice de qué dato sale: ${c.nombre}.`);
      continue;
    }
    const ajenas = c.origen.filter((o) => !clavesValidas.includes(o));
    if (ajenas.length > 0) {
      problemas.push(`La voz y tono de marca cita un dato que no existe en ${c.nombre}: ${ajenas.join(", ")}.`);
    }
  }

  const ajustes = voz.ajustePorPersona.map((a) => normalizar(a.persona));
  for (const nombre of nombresPersonas) {
    const veces = ajustes.filter((a) => a === normalizar(nombre)).length;
    if (veces === 0) problemas.push(`La voz y tono de marca no trae el ajuste de la persona «${nombre}».`);
    if (veces > 1) problemas.push(`La voz y tono de marca repite el ajuste de la persona «${nombre}».`);
  }
  const conocidas = new Set(nombresPersonas.map(normalizar));
  for (const a of voz.ajustePorPersona) {
    if (!conocidas.has(normalizar(a.persona))) {
      problemas.push(`La voz y tono de marca trae un ajuste para una persona que no existe: «${a.persona.trim()}».`);
    }
  }
  return problemas;
}

// Deja solo letras y números separados por un espacio, sin tildes ni
// mayúsculas, con un espacio a cada lado para comparar palabras enteras.
function soloPalabras(texto: string): string {
  const limpio = normalizarTexto(texto).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  return limpio ? ` ${limpio} ` : "";
}

// Todos los textos de una pieza, incluidos los de su formato.
function textosDe(valor: unknown): string[] {
  if (typeof valor === "string") return [valor];
  if (Array.isArray(valor)) return valor.flatMap(textosDe);
  if (valor !== null && typeof valor === "object") return Object.values(valor).flatMap(textosDe);
  return [];
}

// RN-49: ninguna pieza de la muestra usa una frase prohibida de su voz y tono
// de marca. Compara palabras enteras, sin mayúsculas, tildes ni puntuación.
// Devuelve un problema por cada pieza y frase; vacío si cumple.
export function frasesProhibidasEnPiezas(piezas: { fila: number }[], prohibido: string[]): string[] {
  const frases = prohibido.flatMap((f) => {
    const buscada = soloPalabras(f);
    return buscada ? [{ original: f.trim().replace(/^[«"“']+|[»"”'.]+$/g, ""), buscada }] : [];
  });
  return piezas.flatMap(({ fila, ...pieza }) => {
    const texto = textosDe(pieza).map(soloPalabras).join(" ");
    return frases
      .filter((f) => texto.includes(f.buscada))
      .map((f) => `La pieza de la fila ${fila} usa la frase prohibida «${f.original}».`);
  });
}

// RN-50: los lotes son por mes, y cada mes son 4 semanas del plan.
export const SEMANAS_POR_MES = 4;

export function mesDeSemana(semana: number): number {
  return Math.ceil(semana / SEMANAS_POR_MES);
}

// RN-50: el último mes puede quedar más corto.
export function mesesDelPlan(semanasPlan: number): number {
  return Math.ceil(semanasPlan / SEMANAS_POR_MES);
}

// RN-50: se redactan solo las filas del mes sin pieza. RN-43: una pieza
// desactualizada cuenta como sin pieza.
export function filasPorRedactar(
  filas: FilaMinima[],
  mes: number,
  piezas: { indiceFila: number; estado: EstadoPieza }[],
): number[] {
  const vigentes = new Set(piezas.filter((p) => p.estado !== "DESACTUALIZADA").map((p) => p.indiceFila));
  return filas.flatMap((f) => (mesDeSemana(f.semana) === mes && !vigentes.has(f.indice) ? [f.indice] : []));
}

// RN-49: las piezas se redactan con el esqueleto y la muestra aprobados.
export function puedeRedactar(estados: EstadosCapas): boolean {
  return estados.ESQUELETO === "APROBADA" && estados.MUESTRA === "APROBADA";
}

// RN-50 y RN-54: devuelve los problemas del lote; vacío si es válido. Cada
// fila pedida tiene una pieza, y cada pieza dice de qué datos del paquete
// viene.
export function validarLote(
  piezas: { indiceFila: number; origen: string[] }[],
  filasPedidas: number[],
  clavesPaquete: string[],
): string[] {
  const problemas = revisarFilas(
    piezas.map((p) => p.indiceFila),
    filasPedidas,
    "no se pidió en este lote",
  );
  for (const p of piezas) {
    if (p.origen.length === 0) {
      problemas.push(`La pieza de la fila ${numeroFila(p.indiceFila)} no indica de qué dato viene.`);
      continue;
    }
    const ajenas = p.origen.filter((c) => !clavesPaquete.includes(c));
    if (ajenas.length > 0) {
      problemas.push(
        `La pieza de la fila ${numeroFila(p.indiceFila)} cita un dato que no está en el paquete: ${ajenas.join(", ")}.`,
      );
    }
  }
  return problemas;
}
