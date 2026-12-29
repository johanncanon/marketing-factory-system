import { sinFormato } from "./formato";
import { esquemaValorCantidad, type EstadoDato, type ValorDato } from "./tipos";

// Reglas de las capas de la Fase 2 (rebanada 4) como funciones puras.

// RN-41: las capas avanzan en este orden, cada una con aprobación. RN-49: la
// muestra es la capa 5.
export const capasPlan = ["FICHA", "PERSONAS", "EMBUDO", "ESQUELETO", "MUESTRA"] as const;
export type CapaEntregable = (typeof capasPlan)[number];

// RN-43: estados de una capa.
export type EstadoEntregable = "BORRADOR" | "APROBADA" | "DESACTUALIZADA";

// Estado de cada capa que ya existe; la que falta no se ha generado nunca.
export type EstadosCapas = Partial<Record<CapaEntregable, EstadoEntregable>>;

// RN-43 y RN-64: una capa guardada con un esquema anterior que ya no se puede
// leer cuenta como desactualizada: se ve así y se regenera a mano. No se
// escribe nada en la base de datos.
export function estadoVigente(estado: EstadoEntregable, legible: boolean): EstadoEntregable {
  return legible ? estado : "DESACTUALIZADA";
}

export function capaAnterior(capa: CapaEntregable): CapaEntregable | null {
  return capasPlan[capasPlan.indexOf(capa) - 1] ?? null;
}

// RN-42: la ficha se genera con la entrevista completa. RN-41 y RN-43: las
// demás capas, solo con la anterior aprobada. Vale para generar y regenerar.
export function puedeGenerarCapa(p: {
  capa: CapaEntregable;
  entrevistaCompleta: boolean;
  estados: EstadosCapas;
}): boolean {
  if (!p.entrevistaCompleta) return false;
  const anterior = capaAnterior(p.capa);
  return anterior === null || p.estados[anterior] === "APROBADA";
}

// RN-43 y RN-44: se aprueba un borrador cuya capa anterior está aprobada.
// Una capa desactualizada no se aprueba: se regenera.
export function puedeAprobarCapa(p: { capa: CapaEntregable; estados: EstadosCapas }): boolean {
  if (p.estados[p.capa] !== "BORRADOR") return false;
  const anterior = capaAnterior(p.capa);
  return anterior === null || p.estados[anterior] === "APROBADA";
}

// RN-44 (excepción): la ficha se edita a mano solo mientras está en
// borrador. Aprobada o desactualizada, se regenera.
export function puedeEditarFicha(estado: EstadoEntregable | null): boolean {
  return estado === "BORRADOR";
}

// RN-44 (excepción): los bloques de la ficha que se editan a mano.
export const bloquesFicha = [
  "situacion",
  "objetivos",
  "estrategia",
  "tactica",
  "accion",
  "control",
  "dolores",
  "supuestos",
  "pendientes",
  "pilares",
  "canales",
  "formatos",
] as const;
export type BloqueFicha = (typeof bloquesFicha)[number];

// RN-42: las listas de la ficha que no pueden quedar vacías.
const listasObligatorias: Partial<Record<BloqueFicha, string>> = {
  pilares: "Los pilares",
  canales: "Los canales",
  formatos: "Los formatos",
};

// RN-44 y RN-64: lo que impide guardar un bloque editado de la ficha (ya sin
// líneas vacías). Los dolores van de 4 a 8; pilares, canales y formatos
// tienen al menos uno; pilares y canales no llevan marcas que no se
// entiendan. Devuelve el motivo, o null si se puede guardar.
export function problemaBloqueFicha(bloque: BloqueFicha, lineas: string[]): string | null {
  if (bloque === "dolores" && (lineas.length < 4 || lineas.length > 8)) {
    return `Los dolores deben ser entre 4 y 8; hay ${lineas.length}.`;
  }
  const lista = listasObligatorias[bloque];
  if (lista && lineas.length === 0) return `${lista} necesitan al menos uno.`;
  // RN-44: en pilares y canales, una marca que no se entiende (**texto**, un
  // asterisco sin cerrar) se rechaza: la IA podría quitarla al copiar y la
  // comparación con la ficha fallaría.
  if (bloque === "pilares" || bloque === "canales") {
    // Solo cuenta una marca suelta en el borde de una palabra o doble: el
    // guion bajo dentro de una palabra (@grupo_migdal, un correo) es texto.
    const rara = lineas.find((l) => /(^|\s)[*_]|[*_](\s|$)|\*\*|__/.test(sinFormato(l)));
    if (rara) return `Usa *negrita* o _cursiva_; en "${rara}" hay una marca que no se entiende.`;
  }
  return null;
}

// RN-41, RN-43 y RN-66: el calendario se genera por tramos. Su estado sale de
// sus tramos: aprobado si al menos uno está aprobado (así se puede hacer la
// muestra y redactar sus piezas); si no, borrador si alguno lo es; si no,
// desactualizado. Sin tramos, el calendario no existe todavía.
export function estadoCalendario(tramos: { estado: EstadoEntregable }[]): EstadoEntregable | undefined {
  if (tramos.length === 0) return undefined;
  if (tramos.some((t) => t.estado === "APROBADA")) return "APROBADA";
  if (tramos.some((t) => t.estado === "BORRADOR")) return "BORRADOR";
  return "DESACTUALIZADA";
}

// RN-44 y RN-66: un tramo se aprueba si es borrador y el embudo está aprobado.
export function puedeAprobarTramo(estadoTramo: EstadoEntregable | null, estados: EstadosCapas): boolean {
  return estadoTramo === "BORRADOR" && estados.EMBUDO === "APROBADA";
}

// RN-43: regenerar una capa deja desactualizadas las siguientes que existen.
export function capasADesactualizarAlRegenerar(
  capa: CapaEntregable,
  estados: EstadosCapas,
): CapaEntregable[] {
  return capasPlan.slice(capasPlan.indexOf(capa) + 1).filter((c) => estados[c] !== undefined);
}

// RN-19 y RN-43: editar un propósito confirmado deja desactualizadas todas
// las capas que existen.
export function capasADesactualizarAlEditarProposito(estados: EstadosCapas): CapaEntregable[] {
  return capasPlan.filter((c) => estados[c] !== undefined);
}

// --- Parámetros del plan (RN-45 y RN-47) -------------------------------------

export const CLAVE_TIENE_CLIENTES = "situacion.tieneClientes";
export const CLAVE_PLAZO = "objetivos.plazoPlan";
export const CLAVE_FRECUENCIA = "accion.frecuencia";

type DatoParametro = { estado: EstadoDato; valor: ValorDato | null };

export type ParametrosPlan = {
  tieneClientes: string | null;
  semanasPlan: number | null;
  publicacionesPorSemana: number | null;
};

// RN-45: semanas del plan a partir de los meses.
export function semanasDeMeses(meses: number): number {
  return Math.round((meses * 52) / 12);
}

function cantidad(dato: DatoParametro | undefined) {
  if (dato?.estado !== "RESPONDIDO") return null;
  const r = esquemaValorCantidad.safeParse(dato.valor);
  return r.success ? r.data : null;
}

// RN-45 y RN-47: los tres datos de la entrevista que el código usa para
// validar. Un dato sin valor (SUPUESTO, DESCONOCIDO o NO_APLICA) o inválido
// queda en null.
export function parametrosPlan(vigentes: Record<string, DatoParametro>): ParametrosPlan {
  const clientes = vigentes[CLAVE_TIENE_CLIENTES];
  const tieneClientes =
    clientes?.estado === "RESPONDIDO" && typeof clientes.valor === "string" ? clientes.valor : null;

  // RN-45: meses = max del plazo, o min si max es nulo.
  const plazo = cantidad(vigentes[CLAVE_PLAZO]);
  const semanas = plazo ? semanasDeMeses(plazo.max ?? plazo.min) : null;

  // RN-47: publicaciones por semana = min de la frecuencia, entero ≥ 1.
  const frecuencia = cantidad(vigentes[CLAVE_FRECUENCIA]);
  const publicaciones =
    frecuencia && Number.isInteger(frecuencia.min) && frecuencia.min >= 1 ? frecuencia.min : null;

  return {
    tieneClientes,
    semanasPlan: semanas !== null && semanas >= 1 ? semanas : null,
    publicacionesPorSemana: publicaciones,
  };
}

// RN-45 y RN-47: las claves que faltan para generar una capa. El embudo
// necesita tieneClientes y el plazo; el esqueleto, el plazo y la frecuencia.
export function datosFaltantes(capa: CapaEntregable, p: ParametrosPlan): string[] {
  const faltan: string[] = [];
  if (capa === "EMBUDO" && p.tieneClientes === null) faltan.push(CLAVE_TIENE_CLIENTES);
  if ((capa === "EMBUDO" || capa === "ESQUELETO") && p.semanasPlan === null) faltan.push(CLAVE_PLAZO);
  if (capa === "ESQUELETO" && p.publicacionesPorSemana === null) faltan.push(CLAVE_FRECUENCIA);
  return faltan;
}
