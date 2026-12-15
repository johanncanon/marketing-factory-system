import type { EstadoPieza } from "./piezas";
import { ordenRace } from "./embudo";
import type { EstadosCapas } from "./plan";
import type { EstadoDato, EtapaRace, ValorDato } from "./tipos";

// Reglas del Excel por módulos (rebanada 6, RN-47 y RN-62) como funciones
// puras. RN-60: el archivo lo arma src/excel/ con ExcelJS, sin IA.

// RN-62: Esencial va siempre; Calendario y Piezas son opcionales.
export const modulosExcel = ["ESENCIAL", "CALENDARIO", "PIEZAS"] as const;
export type ModuloExcel = (typeof modulosExcel)[number];

// Hojas posibles, en el orden del libro (docs/producto.md, sección 6).
// RN-62 (rebanada 9c): la voz y tono de marca va después de las buyer personas.
// RN-62 y RN-67: la guía del calendario (intenciones y fórmulas) va justo antes
// del calendario.
export const hojasExcel = [
  "FICHA",
  "PERSONAS",
  "VOZ_TONO_MARCA",
  "EMBUDO",
  "GUIA_CALENDARIO",
  "CALENDARIO",
  "PIEZAS",
  "CONTROL",
  "MUESTRA",
] as const;
export type HojaExcel = (typeof hojasExcel)[number];

export const nombresModulo: Record<ModuloExcel, string> = {
  ESENCIAL: "Esencial",
  CALENDARIO: "Calendario",
  PIEZAS: "Piezas",
};

// RN-62: Esencial se ofrece con el embudo aprobado; el calendario, con el
// esqueleto aprobado; las piezas, con al menos una pieza vigente. Sin
// Esencial no se ofrece nada.
export function modulosDisponibles(p: {
  estados: EstadosCapas;
  piezas: { estado: EstadoPieza }[];
}): ModuloExcel[] {
  if (p.estados.EMBUDO !== "APROBADA") return [];
  const modulos: ModuloExcel[] = ["ESENCIAL"];
  if (p.estados.ESQUELETO === "APROBADA") modulos.push("CALENDARIO");
  if (p.piezas.some((x) => x.estado !== "DESACTUALIZADA")) modulos.push("PIEZAS");
  return modulos;
}

// RN-62: los módulos pedidos que no se ofrecen; vacío si todos se pueden dar.
export function modulosNoDisponibles(pedidos: ModuloExcel[], disponibles: ModuloExcel[]): ModuloExcel[] {
  return pedidos.filter((m) => !disponibles.includes(m));
}

// RN-62: las hojas de una combinación de módulos. Esencial va siempre. La
// muestra aprobada va solo si va el calendario sin las piezas. Con la muestra
// aprobada, la voz y tono de marca va en cualquier descarga. La guía del
// calendario va con el calendario.
export function hojasDe(modulos: ModuloExcel[], muestraAprobada: boolean): HojaExcel[] {
  const calendario = modulos.includes("CALENDARIO");
  const piezas = modulos.includes("PIEZAS");
  return hojasExcel.filter((h) => {
    if (h === "VOZ_TONO_MARCA") return muestraAprobada;
    if (h === "GUIA_CALENDARIO" || h === "CALENDARIO") return calendario;
    if (h === "PIEZAS") return piezas;
    if (h === "MUESTRA") return calendario && !piezas && muestraAprobada;
    return true;
  });
}

// RN-62 y RN-66: qué etapas del embudo ya están en el calendario (su tramo está
// aprobado) y cuáles faltan, en el orden de RACE. El Excel y el panel de
// descarga avisan las pendientes.
export function etapasDelCalendario(
  etapasEmbudo: EtapaRace[],
  aprobadas: EtapaRace[],
): { incluidas: EtapaRace[]; pendientes: EtapaRace[] } {
  const delEmbudo = ordenRace.filter((e) => etapasEmbudo.includes(e));
  return {
    incluidas: delEmbudo.filter((e) => aprobadas.includes(e)),
    pendientes: delEmbudo.filter((e) => !aprobadas.includes(e)),
  };
}

// --- Fechas -------------------------------------------------------------------

const MS_POR_DIA = 24 * 60 * 60 * 1000;

const dosDigitos = (n: number) => String(n).padStart(2, "0");

// Fecha ISO (AAAA-MM-DD) si el día existe en ese mes y año; si no, null.
function fechaIso(anio: number, mes: number, dia: number): string | null {
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  if (fecha.getUTCFullYear() !== anio || fecha.getUTCMonth() !== mes - 1 || fecha.getUTCDate() !== dia) {
    return null;
  }
  return `${anio}-${dosDigitos(mes)}-${dosDigitos(dia)}`;
}

// RN-47 y RN-62: la semana 1 empieza en la fecha de inicio y cada semana,
// 7 días después de la anterior. Si la fecha no es válida, null.
export function fechaDeSemana(inicioIso: string, semana: number): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(inicioIso);
  if (!m) return null;
  const inicio = fechaIso(Number(m[1]), Number(m[2]), Number(m[3]));
  if (!inicio) return null;
  const fecha = new Date(Date.parse(`${inicio}T00:00:00Z`) + (semana - 1) * 7 * MS_POR_DIA);
  return fechaIso(fecha.getUTCFullYear(), fecha.getUTCMonth() + 1, fecha.getUTCDate());
}

const meses = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

function sinTildes(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

// RN-62: lee un texto como fecha completa (día, mes y año). Acepta
// AAAA-MM-DD, DD/MM/AAAA (también con - o .) y "D de <mes> de AAAA". Si no
// trae los tres o el día no existe, null.
export function leerFecha(texto: string): string | null {
  const t = sinTildes(texto.trim());
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t);
  if (m) return fechaIso(Number(m[1]), Number(m[2]), Number(m[3]));
  m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(t);
  if (m) return fechaIso(Number(m[3]), Number(m[2]), Number(m[1]));
  m = /\b(\d{1,2}) de ([a-z]+) del? (\d{4})\b/.exec(t);
  if (m) {
    const mes = meses.indexOf(m[2]) + 1;
    return mes > 0 ? fechaIso(Number(m[3]), mes, Number(m[1])) : null;
  }
  return null;
}

export const CLAVE_FECHA_INICIO = "accion.fechaInicio";

// RN-62: el campo de fecha viene prellenado si accion.fechaInicio está
// respondida y se lee como fecha completa.
export function leerFechaInicio(dato: { estado: EstadoDato; valor: ValorDato | null } | undefined): string | null {
  if (dato?.estado !== "RESPONDIDO" || typeof dato.valor !== "string") return null;
  return leerFecha(dato.valor);
}

// --- Nombre del archivo -------------------------------------------------------

// Caracteres que no valen en un nombre de archivo (Windows, macOS y Linux).
const NO_VALIDOS = /[\\/:*?"<>|\u0000-\u001f]/g;

// RN-62: Plan-<proyecto>-<módulos>-<AAAA-MM-DD>.xlsx, con la fecha de
// descarga. Esencial siempre se nombra y los módulos van en orden fijo.
export function nombreArchivoExcel(p: { proyecto: string; modulos: ModuloExcel[]; hoy: Date }): string {
  const proyecto =
    p.proyecto.replace(NO_VALIDOS, "").trim().replace(/\s+/g, "-") || "Proyecto";
  const modulos = modulosExcel
    .filter((m) => m === "ESENCIAL" || p.modulos.includes(m))
    .map((m) => nombresModulo[m])
    .join("-");
  const fecha = `${p.hoy.getFullYear()}-${dosDigitos(p.hoy.getMonth() + 1)}-${dosDigitos(p.hoy.getDate())}`;
  return `Plan-${proyecto}-${modulos}-${fecha}.xlsx`;
}
