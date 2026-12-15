import "server-only";
import type ExcelJS from "exceljs";
import { textoTipo } from "@/src/config/calendario";
import { etapasRace } from "@/src/config/etapas-race";
import {
  explicacionGuia,
  formulas,
  guiaFormulas,
  guiaIntenciones,
  intenciones,
  lineaExplicacion,
  type LineaGuia,
} from "@/src/config/intencion";
import type { EstadoPieza } from "@/src/dominio/piezas";
import type { EtapaRace } from "@/src/dominio/tipos";
import type { EtapaEmbudo } from "@/src/ia/esquemas/plan-embudo";
import type { FilaCalendario } from "@/src/ia/esquemas/plan-esqueleto";
import type { Ficha } from "@/src/ia/esquemas/plan-ficha";
import type { Persona } from "@/src/ia/esquemas/plan-personas";
import type { FormatoPieza, Pieza, VozTonoMarca } from "@/src/ia/esquemas/plan-pieza";

// RN-60: una función por hoja. Solo escribe lo que recibe; no decide qué
// hojas van ni calcula fechas (eso es de src/dominio/excel.ts).
// Rebanada 7: estilo profesional (encabezado con color, bordes, filas
// alternadas, color por etapa RACE igual al de la pantalla) y listo para
// imprimir en horizontal, ajustado al ancho.

export type PropositoExcel = { fase: string; texto: string };

// RN-47 y RN-62: la fila del calendario con su N° y su día ya calculados
// ("Mar 14-ene" con fecha, "S3 · Mar" sin ella).
export type FilaExcel = FilaCalendario & { numero: number; dia: string };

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
type Celda = string | number;

const nombresEtapa = (etapa: EtapaRace) => etapasRace[etapa].nombre;

// Colores del sistema visual (app/globals.css), en ARGB para ExcelJS.
const argb = (hex: string) => `FF${hex.replace("#", "").toUpperCase()}`;
const COLOR = {
  principal: argb("#24573f"),
  textoClaro: argb("#ffffff"),
  texto: argb("#1e2b24"),
  borde: argb("#dce2dc"),
  alterna: argb("#f4f6f4"),
  banda: argb("#e3ece5"),
  campo: argb("#f1f4f1"),
};

const relleno = (color: string): ExcelJS.Fill => ({ type: "pattern", pattern: "solid", fgColor: { argb: color } });
const lineaFina: Partial<ExcelJS.Border> = { style: "thin", color: { argb: COLOR.borde } };
const bordes: Partial<ExcelJS.Borders> = { top: lineaFina, left: lineaFina, bottom: lineaFina, right: lineaFina };

// Horizontal, ajustada al ancho de la página (el alto, las páginas que haga falta).
function paraImprimir(hoja: ExcelJS.Worksheet, filaTitulos?: number) {
  hoja.pageSetup = {
    ...hoja.pageSetup,
    orientation: "landscape",
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
    horizontalCentered: true,
    margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.3, footer: 0.3 },
    ...(filaTitulos ? { printTitlesRow: `${filaTitulos}:${filaTitulos}` } : {}),
  };
}

// Pinta la celda de una etapa con su color (el mismo de la pantalla).
function pintarEtapa(celda: ExcelJS.Cell, etapa: EtapaRace) {
  celda.fill = relleno(argb(etapasRace[etapa].fondo));
  celda.font = { bold: true, color: { argb: COLOR.texto } };
  celda.border = { ...bordes, left: { style: "thick", color: { argb: argb(etapasRace[etapa].color) } } };
}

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

// Hoja en forma de tabla: encabezado con color y congelado, una fila por
// elemento, filas alternadas y bordes. Si se indica, la columna de la etapa
// lleva el color de cada etapa (`etapas[i]` es la etapa de la fila i). Con
// `nota` (rebanada 9c), la primera fila es un aviso y el encabezado pasa a la
// segunda.
function tabla(
  libro: ExcelJS.Workbook,
  nombre: string,
  columnas: Columna[],
  filas: Celda[][],
  etapas?: { columna: string; valores: EtapaRace[] },
  nota?: string,
) {
  const hoja = libro.addWorksheet(nombre);
  const filaTitulos = nota ? 2 : 1;
  hoja.columns = columnas.map((c) => ({ key: c.titulo, width: c.ancho }));
  if (nota) {
    hoja.addRow([nota]);
    hoja.mergeCells(1, 1, 1, columnas.length);
    const celda = hoja.getCell(1, 1);
    celda.font = { italic: true, bold: true, color: { argb: COLOR.texto } };
    celda.fill = relleno(COLOR.banda);
    celda.alignment = { vertical: "middle", wrapText: true };
    hoja.getRow(1).height = 30;
  }
  hoja.addRow(columnas.map((c) => c.titulo));
  hoja.views = [{ state: "frozen", ySplit: filaTitulos }];
  hoja.addRows(filas);

  hoja.eachRow((fila, n) => {
    if (n < filaTitulos) return;
    fila.alignment = { vertical: "top", wrapText: true };
    for (let c = 1; c <= columnas.length; c++) {
      const celda = fila.getCell(c);
      celda.border = bordes;
      if (n === filaTitulos) {
        celda.fill = relleno(COLOR.principal);
        celda.font = { bold: true, color: { argb: COLOR.textoClaro } };
        celda.alignment = { vertical: "middle", wrapText: true };
      } else if ((n - filaTitulos) % 2 === 0) {
        celda.fill = relleno(COLOR.alterna);
      }
    }
  });
  hoja.getRow(filaTitulos).height = 32;

  if (etapas) {
    const columna = columnas.findIndex((c) => c.titulo === etapas.columna) + 1;
    etapas.valores.forEach((etapa, i) => pintarEtapa(hoja.getRow(i + filaTitulos + 1).getCell(columna), etapa));
  }
  paraImprimir(hoja, filaTitulos);
  return hoja;
}

// Hoja en forma de ficha: un título por bloque, en una banda de color, y
// debajo sus pares campo-valor con bordes.
function bloques(libro: ExcelJS.Workbook, nombre: string, items: { titulo: string; campos: [string, string][] }[]) {
  const hoja = libro.addWorksheet(nombre);
  hoja.columns = [{ width: 24 }, { width: 100 }];
  for (const item of items) {
    const titulo = hoja.addRow([item.titulo]);
    hoja.mergeCells(titulo.number, 1, titulo.number, 2);
    titulo.height = 24;
    const celdaTitulo = titulo.getCell(1);
    celdaTitulo.font = { bold: true, size: 13, color: { argb: COLOR.textoClaro } };
    celdaTitulo.fill = relleno(COLOR.principal);
    celdaTitulo.alignment = { vertical: "middle" };
    for (const [campo, valor] of item.campos) {
      const fila = hoja.addRow([campo, valor]);
      fila.alignment = { vertical: "top", wrapText: true };
      fila.getCell(1).font = { bold: true };
      fila.getCell(1).fill = relleno(COLOR.campo);
      fila.getCell(1).border = bordes;
      fila.getCell(2).border = bordes;
    }
    hoja.addRow([]);
  }
  paraImprimir(hoja);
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
        // RN-64: los dolores de los clientes.
        ["Dolores", lineas(ficha.dolores)],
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
        ["Perfil", p.perfil],
        ["Disparador", p.disparador],
        ["Necesidades", lineas(p.necesidades)],
        ["Dolores", lineas(p.dolores)],
        ["Objeciones", lineas(p.objeciones)],
        ["Criterios de decisión", lineas(p.criteriosDecision)],
        ["Canales", lineas(p.canales)],
        ["Tono", p.tono],
      ],
    })),
  );
}

// RN-49 y RN-62: la voz y tono de marca aprobada con la muestra.
const ejesTono: [keyof VozTonoMarca["ejesTono"], string][] = [
  ["formalCasual", "Formal (1) a casual (5)"],
  ["serioDivertido", "Serio (1) a divertido (5)"],
  ["respetuosoIrreverente", "Respetuoso (1) a irreverente (5)"],
  ["sobrioEntusiasta", "Sobrio (1) a entusiasta (5)"],
];

export function hojaVozTonoMarca(libro: ExcelJS.Workbook, v: VozTonoMarca): void {
  bloques(libro, "Voz y tono de marca", [
    {
      titulo: "Voz y tono de marca",
      campos: [
        ["Personalidad", lineas(v.personalidad.map((p) => `Es ${p.es}; no es ${p.noEs}.`))],
        ["Persona gramatical", v.personaGramatical.valor === "YO" ? "Yo" : "Nosotros"],
        ["Ritmo", v.ritmo.texto],
        ["Tecnicismos", v.tecnicismos.texto],
        ["Metáforas", v.metaforas.texto],
        ["Posturas", lineas(v.posturas.map((p) => p.texto))],
        ["Qué es premium", v.premium.texto],
        ["Frases prohibidas", lineas(v.prohibido.map((f) => `"${f}"`))],
      ],
    },
    {
      titulo: "Ejes de tono",
      campos: ejesTono.map(([clave, nombre]): [string, string] => [
        nombre,
        `${v.ejesTono[clave].posicion} de 5. ${v.ejesTono[clave].explicacion}`,
      ]),
    },
    {
      titulo: "Ajuste por buyer persona",
      campos: v.ajustePorPersona.map((a): [string, string] => [a.persona, a.ajuste]),
    },
  ]);
}

// RN-45: la función fija de la etapa, su título propio y las 4 partes.
function queSeBuscaExcel(e: EtapaEmbudo): string {
  const q = e.queSeBusca;
  return [
    etapasRace[e.etapa].funcion,
    q.titulo,
    "",
    `A quién: ${q.aQuien}`,
    `Al terminar piensan: ${q.piensan}`,
    `Al terminar hacen: ${q.hacen}`,
    `Mensaje central: ${q.mensajeCentral}`,
  ].join("\n");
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
      { titulo: "Dolores que ataca", ancho: 40 },
      { titulo: "Pilares", ancho: 30 },
    ],
    etapas.map((e) => [
      nombresEtapa(e.etapa),
      e.semanaInicio,
      e.semanaFin,
      e.peso,
      queSeBuscaExcel(e),
      lineas(e.dolores),
      lineas(e.pilares),
    ]),
    { columna: "Etapa", valores: etapas.map((e) => e.etapa) },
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
      nombresEtapa(e.etapa),
      e.indicador.nombre,
      e.indicador.meta,
      e.indicador.herramienta,
      e.indicador.frecuenciaRevision,
    ]),
    { columna: "Etapa", valores: etapas.map((e) => e.etapa) },
  );
}

// --- Calendario ---------------------------------------------------------------

// RN-62 y RN-67: la guía para leer el calendario: qué significan la intención
// y la fórmula, con el mismo texto que el cuadro de la app.
export function hojaGuiaCalendario(libro: ExcelJS.Workbook): void {
  const campos = (lineas: LineaGuia[]) => lineas.map((l): [string, string] => [l.nombre, l.texto]);
  bloques(libro, "Guía del calendario", [
    { titulo: lineaExplicacion(explicacionGuia.intencion), campos: campos(guiaIntenciones) },
    { titulo: lineaExplicacion(explicacionGuia.formula), campos: campos(guiaFormulas) },
  ]);
}

// RN-62 y RN-66: las etapas del calendario, por su nombre visible.
export type EtapasCalendarioExcel = { incluidas: EtapaRace[]; pendientes: EtapaRace[] };

const listaNombres = (etapas: EtapaRace[]) => {
  const nombres = etapas.map(nombresEtapa);
  return nombres.length > 1 ? `${nombres.slice(0, -1).join(", ")} y ${nombres.at(-1)}` : (nombres[0] ?? "");
};

// RN-62 y RN-66: el aviso de las etapas que aún no están en el calendario.
function notaEtapas(e: EtapasCalendarioExcel): string | undefined {
  if (e.pendientes.length === 0) return undefined;
  const incluye = e.incluidas.length ? `Incluye: ${listaNombres(e.incluidas)}. ` : "";
  return `${incluye}Pendientes: ${listaNombres(e.pendientes)} (se agregan al aprobar su tramo).`;
}

// RN-61: una fila por publicación, con datos cortos para quien programa y el
// cliente. La escena y el objetivo (el brief) no van: se ven en la app. La
// hora queda vacía para quien programa. RN-62: un aviso si faltan etapas por
// aprobar (RN-66).
export function hojaCalendario(
  libro: ExcelJS.Workbook,
  filas: FilaExcel[],
  etapasCalendario: EtapasCalendarioExcel,
): void {
  const columnas: Columna[] = [
    { titulo: "N°", ancho: 6 },
    { titulo: "Día", ancho: 12 },
    { titulo: "Hora", ancho: 8 },
    { titulo: "Red", ancho: 14 },
    { titulo: "Tipo", ancho: 24 },
    { titulo: "Etapa", ancho: 14 },
    { titulo: "Intención", ancho: 12 },
    { titulo: "Fórmula", ancho: 10 },
    { titulo: "Pilar", ancho: 20 },
    { titulo: "Buyer persona", ancho: 25 },
    { titulo: "Dolor", ancho: 35 },
    { titulo: "Tema", ancho: 40 },
    { titulo: "CTA", ancho: 22 },
  ];
  tabla(
    libro,
    "Calendario",
    columnas,
    filas.map((f) => [
      f.numero,
      f.dia,
      "",
      f.canal,
      textoTipo(f.tipo, f.formato),
      nombresEtapa(f.etapa),
      intenciones[f.intencion].nombre,
      formulas[f.formula].nombre,
      f.pilar,
      f.persona,
      f.dolor,
      f.tema,
      f.llamadoAccion,
    ]),
    { columna: "Etapa", valores: filas.map((f) => f.etapa) },
    notaEtapas(etapasCalendario),
  );
}

// --- Piezas y muestra ---------------------------------------------------------

// RN-51 y RN-61: los campos propios del tipo de formato, cada uno en su
// columna: titular, apoyo, descripción visual, partes, duración y palabras
// clave. Lo que el tipo no tiene queda vacío.
type CamposFormato = {
  titular: string;
  apoyo: string;
  descripcionVisual: string;
  partes: string;
  duracion: number | string;
  palabrasClave: string;
};

const numeradas = (items: string[]) => items.map((x, i) => `${i + 1}. ${x}`).join("\n");

function camposFormato(f: FormatoPieza): CamposFormato {
  const vacio: CamposFormato = { titular: "", apoyo: "", descripcionVisual: "", partes: "", duracion: "", palabrasClave: "" };
  switch (f.tipo) {
    case "CARRUSEL":
      return { ...vacio, partes: numeradas(f.diapositivas) };
    case "VIDEO":
      return {
        ...vacio,
        partes: numeradas(f.escenas.map((e) => `Se ve: ${e.seVe}\nSe dice: ${e.seDice}`)),
        duracion: f.duracionSegundos,
      };
    case "IMAGEN":
      return { ...vacio, titular: f.titular, apoyo: f.apoyo, descripcionVisual: f.descripcionVisual };
    case "TEXTO":
      return vacio;
    case "CORREO":
      return { ...vacio, titular: f.asunto, apoyo: f.preencabezado };
    case "BLOG":
      return {
        ...vacio,
        titular: f.titulo,
        apoyo: f.metaDescripcion,
        partes: numeradas(f.subtitulos),
        palabrasClave: f.palabrasClave.join(", "),
      };
    case "PAGINA":
      return { ...vacio, titular: f.titular, apoyo: f.subtitulo, partes: numeradas(f.secciones) };
  }
}

const columnasPieza: Columna[] = [
  { titulo: "Fila", ancho: 6 },
  { titulo: "Semana", ancho: 8 },
  { titulo: "Etapa", ancho: 14 },
  { titulo: "Buyer persona", ancho: 22 },
  { titulo: "Canal", ancho: 14 },
  { titulo: "Formato", ancho: 14 },
  { titulo: "Idea central", ancho: 35 },
  { titulo: "Gancho", ancho: 35 },
  { titulo: "Cuerpo", ancho: 70 },
  { titulo: "CTA", ancho: 30 },
  { titulo: "Hashtags", ancho: 25 },
  { titulo: "Titular, título o asunto", ancho: 30 },
  { titulo: "Apoyo, subtítulo o meta descripción", ancho: 35 },
  { titulo: "Descripción visual", ancho: 40 },
  { titulo: "Diapositivas, escenas o secciones", ancho: 50 },
  { titulo: "Duración (s)", ancho: 10 },
  { titulo: "Palabras clave", ancho: 25 },
];

function celdasPieza(numero: number, fila: FilaCalendario, pieza: Pieza | null): Celda[] {
  const f = pieza ? camposFormato(pieza.formato) : null;
  return [
    numero,
    fila.semana,
    nombresEtapa(fila.etapa),
    fila.persona,
    fila.canal,
    fila.formato,
    pieza?.ideaCentral ?? "",
    pieza?.gancho ?? "",
    pieza?.cuerpo ?? "",
    pieza?.cta ?? "",
    pieza ? pieza.hashtags.join(" ") : "",
    f?.titular ?? "",
    f?.apoyo ?? "",
    f?.descripcionVisual ?? "",
    f?.partes ?? "",
    f?.duracion ?? "",
    f?.palabrasClave ?? "",
  ];
}

// RN-62: la muestra aprobada, como guía de tono.
export function hojaMuestra(libro: ExcelJS.Workbook, muestra: MuestraExcel[]): void {
  tabla(
    libro,
    "Muestra",
    columnasPieza,
    muestra.map((m) => celdasPieza(m.numero, m.fila, m.pieza)),
    { columna: "Etapa", valores: muestra.map((m) => m.fila.etapa) },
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
    { columna: "Etapa", valores: piezas.map((p) => p.fila.etapa) },
  );
}
