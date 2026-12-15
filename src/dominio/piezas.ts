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

// RN-51: el tipo de cada pieza viene de su fila del calendario. Devuelve un
// problema por cada pieza que trae otro tipo; vacío si todas coinciden. Las
// filas que faltan o sobran las revisan validarMuestra y validarLote.
export function problemasTipo(piezas: { indiceFila: number; tipo: string }[], tipoDeFila: Map<number, string>): string[] {
  return piezas.flatMap((p) => {
    const esperado = tipoDeFila.get(p.indiceFila);
    return esperado !== undefined && esperado !== p.tipo
      ? [`La pieza de la fila ${numeroFila(p.indiceFila)} es de tipo ${p.tipo}, pero su fila pide ${esperado}.`]
      : [];
  });
}

// --- Campos para copiar y pegar (rebanada B) ------------------------------------

// RN-61: los campos de una pieza, en tres grupos, igual en la app y en las
// hojas Piezas y Muestra del Excel. Cada campo es el texto de su celda, listo
// para copiar y pegar.
export type CampoPieza =
  | "gancho"
  | "cuerpo"
  | "cta"
  | "hashtags"
  | "titular"
  | "apoyo"
  | "descripcionVisual"
  | "diapositivasEscenas"
  | "duracion"
  | "tituloAsunto"
  | "metaSubtitulo"
  | "palabrasClave";

export type IdGrupoPieza = "PUBLICAR" | "DISENIO" | "WEB";

export type GrupoPieza = { id: IdGrupoPieza; titulo: string; campos: { campo: CampoPieza; titulo: string }[] };

export const gruposPieza: readonly GrupoPieza[] = [
  {
    id: "PUBLICAR",
    titulo: "Texto para publicar",
    campos: [
      { campo: "gancho", titulo: "Gancho" },
      { campo: "cuerpo", titulo: "Cuerpo" },
      { campo: "cta", titulo: "CTA" },
      { campo: "hashtags", titulo: "Hashtags" },
    ],
  },
  {
    id: "DISENIO",
    titulo: "Para el diseño",
    campos: [
      { campo: "titular", titulo: "Titular" },
      { campo: "apoyo", titulo: "Apoyo" },
      { campo: "descripcionVisual", titulo: "Descripción visual" },
      { campo: "diapositivasEscenas", titulo: "Diapositivas o escenas" },
      { campo: "duracion", titulo: "Duración (s)" },
    ],
  },
  {
    id: "WEB",
    titulo: "Blog, correo o página",
    campos: [
      { campo: "tituloAsunto", titulo: "Título o asunto" },
      { campo: "metaSubtitulo", titulo: "Meta descripción, preencabezado o subtítulo" },
      { campo: "palabrasClave", titulo: "Palabras clave" },
    ],
  },
];

// Lo mínimo de una pieza para sus campos. Acepta una pieza a medias, mientras
// llega en streaming.
type Texto = string | undefined;
export type PiezaParaCampos = {
  gancho?: Texto;
  cuerpo?: Texto;
  cta?: Texto;
  hashtags?: Texto[];
  formato?: {
    tipo?: string;
    titular?: Texto;
    apoyo?: Texto;
    descripcionVisual?: Texto;
    diapositivas?: Texto[];
    escenas?: ({ seVe?: Texto; seDice?: Texto } | undefined)[];
    duracionSegundos?: number;
    asunto?: Texto;
    preencabezado?: Texto;
    titulo?: Texto;
    metaDescripcion?: Texto;
    palabrasClave?: Texto[];
    subtitulo?: Texto;
    // No tienen campo propio: ya van en el cuerpo.
    subtitulos?: Texto[];
    secciones?: Texto[];
  };
};

export type CamposPieza = Record<CampoPieza, string | number>;

const definidos = (items: Texto[] | undefined): string[] => (items ?? []).filter((x): x is string => Boolean(x));
const numeradas = (items: string[]) => items.map((x, i) => `${i + 1}. ${x}`).join("\n");

function textoEscena(e: { seVe?: Texto; seDice?: Texto }): string {
  return [e.seVe ? `Se ve: ${e.seVe}` : null, e.seDice ? `Se dice: ${e.seDice}` : null].filter(Boolean).join("\n");
}

// RN-61: el texto de cada campo. Lo que no aplica al tipo queda vacío. En una
// página, el titular va en "Título o asunto" y el subtítulo en "Meta
// descripción, preencabezado o subtítulo". Los subtítulos del blog y las
// secciones de la página no tienen campo propio: ya van en el cuerpo.
export function camposPieza(pieza: PiezaParaCampos): CamposPieza {
  const f = pieza.formato ?? {};
  const campos: CamposPieza = {
    gancho: pieza.gancho ?? "",
    cuerpo: pieza.cuerpo ?? "",
    cta: pieza.cta ?? "",
    hashtags: definidos(pieza.hashtags).join(" "),
    titular: "",
    apoyo: "",
    descripcionVisual: "",
    diapositivasEscenas: "",
    duracion: "",
    tituloAsunto: "",
    metaSubtitulo: "",
    palabrasClave: "",
  };
  switch (f.tipo) {
    case "IMAGEN":
      return { ...campos, titular: f.titular ?? "", apoyo: f.apoyo ?? "", descripcionVisual: f.descripcionVisual ?? "" };
    case "CARRUSEL":
      return { ...campos, diapositivasEscenas: numeradas(definidos(f.diapositivas)) };
    case "VIDEO": {
      const escenas = (f.escenas ?? []).flatMap((e) => (e ? [textoEscena(e)] : [])).filter(Boolean);
      return { ...campos, diapositivasEscenas: numeradas(escenas), duracion: f.duracionSegundos ?? "" };
    }
    case "CORREO":
      return { ...campos, tituloAsunto: f.asunto ?? "", metaSubtitulo: f.preencabezado ?? "" };
    case "BLOG":
      return {
        ...campos,
        tituloAsunto: f.titulo ?? "",
        metaSubtitulo: f.metaDescripcion ?? "",
        palabrasClave: definidos(f.palabrasClave).join(", "),
      };
    case "PAGINA":
      return { ...campos, tituloAsunto: f.titular ?? "", metaSubtitulo: f.subtitulo ?? "" };
    default:
      return campos;
  }
}

// RN-61: la publicación completa, para pegarla de una vez: gancho, cuerpo, CTA
// y hashtags, en ese orden y separados por una línea en blanco. Los campos
// vacíos no dejan líneas de más.
export function textoPublicacion(campos: Pick<CamposPieza, "gancho" | "cuerpo" | "cta" | "hashtags">): string {
  return [campos.gancho, campos.cuerpo, campos.cta, campos.hashtags]
    .map((x) => String(x).trim())
    .filter(Boolean)
    .join("\n\n");
}
