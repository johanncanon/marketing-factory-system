import "server-only";
import type ExcelJS from "exceljs";
import type { EstadoPieza } from "@/src/dominio/piezas";
import type { EtapaRace } from "@/src/dominio/tipos";
import type { EtapaEmbudo } from "@/src/ia/esquemas/plan-embudo";
import type { FilaCalendario } from "@/src/ia/esquemas/plan-esqueleto";
import type { Ficha } from "@/src/ia/esquemas/plan-ficha";
import type { Persona } from "@/src/ia/esquemas/plan-personas";
import type { FormatoPieza, Pieza } from "@/src/ia/esquemas/plan-pieza";

// RN-60: una función por hoja. Solo escribe lo que recibe; no decide qué
// hojas van ni calcula fechas (eso es de src/dominio/excel.ts). Legibilidad
// mínima: encabezado en negrita, anchos y ajuste de texto.

export type PropositoExcel = { fase: string; texto: string };

// RN-47 y RN-62: la fila del esqueleto con la fecha de inicio de su semana,
// si el consultor dio una.
export type FilaExcel = FilaCalendario & { inicioSemana: string | null };

// RN-49: pieza de la muestra, sobre su fila del esqueleto (numerada desde 1).
export type MuestraExcel = { numero: number; fila: FilaCalendario; pieza: Pieza };

// RN-61: pieza vigente con su origen, estado y último chequeo.
export type PiezaExcel = {
  numero: number;
  fila: FilaCalendario;
  pieza: Pieza | null;
  origen: string[];
  estado: EstadoPieza;
  chequeo: { aprobado: boolean; problemas: string[] } | null;
};

type Columna = { titulo: string; ancho: number };

const nombresEtapa: Record<EtapaRace, string> = {
  ALCANCE: "Alcance",
  INTERACCION: "Interacción",
  CONVERSION: "Conversión",
  FIDELIZACION: "Fidelización",
};

const nombresEstado: Record<EstadoPieza, string> = {
  REDACTADA: "Redactada",
  APROBADA: "Aprobada",
  REVISION_HUMANA: "Revisión humana",
  DESACTUALIZADA: "Desactualizada",
};

const titulosSeccion: Record<keyof Ficha["secciones"], string> = {
  situacion: "Situación",
  objetivos: "Objetivos",
  estrategia: "Estrategia",
  tactica: "Táctica",
  accion: "Acción",
  control: "Control",
};

const lineas = (items: string[]) => items.join("\n");

// Hoja en forma de tabla: encabezado en negrita y una fila por elemento.
function tabla(libro: ExcelJS.Workbook, nombre: string, columnas: Columna[], filas: (string | number)[][]) {
  const hoja = libro.addWorksheet(nombre);
  hoja.columns = columnas.map((c) => ({ header: c.titulo, width: c.ancho }));
  hoja.getRow(1).font = { bold: true };
  hoja.views = [{ state: "frozen", ySplit: 1 }];
  hoja.addRows(filas);
  hoja.eachRow((fila) => {
    fila.alignment = { vertical: "top", wrapText: true };
  });
  return hoja;
}

// Hoja en forma de ficha: un título por bloque y debajo sus pares campo-valor.
function bloques(libro: ExcelJS.Workbook, nombre: string, items: { titulo: string; campos: [string, string][] }[]) {
  const hoja = libro.addWorksheet(nombre);
  hoja.columns = [{ width: 24 }, { width: 90 }];
  for (const item of items) {
    hoja.addRow([item.titulo]).font = { bold: true, size: 13 };
    for (const [campo, valor] of item.campos) {
      const fila = hoja.addRow([campo, valor]);
      fila.getCell(1).font = { bold: true };
      fila.alignment = { vertical: "top", wrapText: true };
    }
    hoja.addRow([]);
  }
  return hoja;
}

// --- Esencial -----------------------------------------------------------------

export function hojaFicha(libro: ExcelJS.Workbook, ficha: Ficha, propositos: PropositoExcel[]): void {
  const secciones = (Object.keys(titulosSeccion) as (keyof Ficha["secciones"])[]).map(
    (k): [string, string] => [titulosSeccion[k], lineas(ficha.secciones[k])],
  );
  bloques(libro, "Ficha", [
    { titulo: "Ficha del proyecto", campos: secciones },
    {
      titulo: "Listas",
      campos: [
        ["Pilares", lineas(ficha.pilares)],
        ["Canales", lineas(ficha.canales)],
        ["Formatos", lineas(ficha.formatos)],
      ],
    },
    {
      titulo: "Supuestos y pendientes",
      campos: [
        ["Supuestos", lineas(ficha.supuestos)],
        ["Pendientes", lineas(ficha.pendientes)],
      ],
    },
    { titulo: "Propósitos refinados", campos: propositos.map((p): [string, string] => [p.fase, p.texto]) },
  ]);
}

export function hojaPersonas(libro: ExcelJS.Workbook, personas: Persona[]): void {
  bloques(
    libro,
    "Buyer personas",
    personas.map((p) => ({
      titulo: p.nombre,
      campos: [
        ["Descripción", p.descripcion],
        ["Necesidades", lineas(p.necesidades)],
        ["Dolores", lineas(p.dolores)],
        ["Objeciones", lineas(p.objeciones)],
        ["Canales", lineas(p.canales)],
        ["Tono", p.tono],
      ],
    })),
  );
}

export function hojaEmbudo(libro: ExcelJS.Workbook, etapas: EtapaEmbudo[]): void {
  tabla(
    libro,
    "Embudo",
    [
      { titulo: "Etapa", ancho: 14 },
      { titulo: "Semana de inicio", ancho: 10 },
      { titulo: "Semana de fin", ancho: 10 },
      { titulo: "Peso (%)", ancho: 10 },
      { titulo: "Qué se busca", ancho: 60 },
      { titulo: "Pilares", ancho: 30 },
    ],
    etapas.map((e) => [nombresEtapa[e.etapa], e.semanaInicio, e.semanaFin, e.peso, e.queSeBusca, lineas(e.pilares)]),
  );
}

// RN-48: un indicador por etapa, tomado del embudo aprobado.
export function hojaControl(libro: ExcelJS.Workbook, etapas: EtapaEmbudo[]): void {
  tabla(
    libro,
    "Control",
    [
      { titulo: "Etapa", ancho: 14 },
      { titulo: "Indicador", ancho: 35 },
      { titulo: "Meta", ancho: 35 },
      { titulo: "Herramienta", ancho: 25 },
      { titulo: "Frecuencia de revisión", ancho: 22 },
    ],
    etapas.map((e) => [
      nombresEtapa[e.etapa],
      e.indicador.nombre,
      e.indicador.meta,
      e.indicador.herramienta,
      e.indicador.frecuenciaRevision,
    ]),
  );
}

// --- Calendario ---------------------------------------------------------------

// RN-47: una fila por pieza. RN-62: con fecha, la de inicio de cada semana.
export function hojaCalendario(libro: ExcelJS.Workbook, filas: FilaExcel[], conFecha: boolean): void {
  const columnas: Columna[] = [
    { titulo: "Semana", ancho: 8 },
    ...(conFecha ? [{ titulo: "Inicio de semana", ancho: 14 }] : []),
    { titulo: "Etapa", ancho: 14 },
    { titulo: "Pilar", ancho: 20 },
    { titulo: "Persona", ancho: 25 },
    { titulo: "Canal", ancho: 14 },
    { titulo: "Formato", ancho: 14 },
    { titulo: "Tema", ancho: 45 },
    { titulo: "Objetivo", ancho: 45 },
    { titulo: "Llamado a la acción", ancho: 35 },
  ];
  tabla(
    libro,
    "Calendario",
    columnas,
    filas.map((f) => [
      f.semana,
      ...(conFecha ? [f.inicioSemana ?? ""] : []),
      nombresEtapa[f.etapa],
      f.pilar,
      f.persona,
      f.canal,
      f.formato,
      f.tema,
      f.objetivo,
      f.llamadoAccion,
    ]),
  );
}

// --- Piezas y muestra ---------------------------------------------------------

// RN-51: los campos propios del tipo de formato, como texto.
function camposFormato(f: FormatoPieza): string {
  switch (f.tipo) {
    case "CARRUSEL":
      return `Diapositivas:\n${lineas(f.diapositivas)}`;
    case "VIDEO":
      return `Escenas:\n${lineas(f.escenas)}\nDuración: ${f.duracionSegundos} s`;
    case "IMAGEN":
      return `Texto en la imagen: ${f.textoEnImagen}`;
    case "TEXTO":
      return "";
    case "CORREO":
      return `Asunto: ${f.asunto}\nPreencabezado: ${f.preencabezado}`;
    case "BLOG":
      return `Título: ${f.titulo}\nPalabras clave: ${f.palabrasClave.join(", ")}\nSubtítulos:\n${lineas(f.subtitulos)}`;
  }
}

const columnasPieza: Columna[] = [
  { titulo: "Fila", ancho: 6 },
  { titulo: "Semana", ancho: 8 },
  { titulo: "Etapa", ancho: 14 },
  { titulo: "Persona", ancho: 22 },
  { titulo: "Canal", ancho: 14 },
  { titulo: "Formato", ancho: 14 },
  { titulo: "Idea central", ancho: 35 },
  { titulo: "Gancho", ancho: 35 },
  { titulo: "Cuerpo", ancho: 70 },
  { titulo: "CTA", ancho: 30 },
  { titulo: "Hashtags", ancho: 25 },
  { titulo: "Campos del formato", ancho: 45 },
];

function celdasPieza(numero: number, fila: FilaCalendario, pieza: Pieza | null): (string | number)[] {
  return [
    numero,
    fila.semana,
    nombresEtapa[fila.etapa],
    fila.persona,
    fila.canal,
    fila.formato,
    pieza?.ideaCentral ?? "",
    pieza?.gancho ?? "",
    pieza?.cuerpo ?? "",
    pieza?.cta ?? "",
    pieza ? pieza.hashtags.join(" ") : "",
    pieza ? camposFormato(pieza.formato) : "",
  ];
}

// RN-62: la muestra aprobada, como guía de tono.
export function hojaMuestra(libro: ExcelJS.Workbook, muestra: MuestraExcel[]): void {
  tabla(
    libro,
    "Muestra",
    columnasPieza,
    muestra.map((m) => celdasPieza(m.numero, m.fila, m.pieza)),
  );
}

// RN-52: resultado del último chequeo, en palabras.
function resultadoChequeo(chequeo: PiezaExcel["chequeo"]): string {
  if (!chequeo) return "Sin revisar";
  if (chequeo.aprobado) return "Pasó";
  return chequeo.problemas.length > 0 ? `No pasó:\n${lineas(chequeo.problemas)}` : "No pasó";
}

// RN-61: todas las piezas vigentes, con origen, estado y resultado del chequeo.
export function hojaPiezas(libro: ExcelJS.Workbook, piezas: PiezaExcel[]): void {
  tabla(
    libro,
    "Piezas",
    [
      ...columnasPieza,
      { titulo: "Origen", ancho: 30 },
      { titulo: "Estado", ancho: 16 },
      { titulo: "Chequeo", ancho: 45 },
    ],
    piezas.map((p) => [
      ...celdasPieza(p.numero, p.fila, p.pieza),
      lineas(p.origen),
      nombresEstado[p.estado],
      resultadoChequeo(p.chequeo),
    ]),
  );
}
