import "server-only";
import { z } from "zod";
import { listarDatosProyecto } from "@/src/bd/datos-estructurados";
import {
  actualizarContenido,
  aprobarEntregable,
  guardarBorrador,
  listarEntregables,
  type EntregableGuardado,
} from "@/src/bd/entregables";
import { listarPiezas } from "@/src/bd/piezas";
import {
  aprobarTramo as aprobarTramoGuardado,
  guardarTramoBorrador,
  listarTramos,
  type TramoGuardado,
} from "@/src/bd/tramos";
import { listarPropositos, obtenerProposito } from "@/src/bd/propositos";
import { obtenerProyecto } from "@/src/bd/proyectos";
import { diasPorPiezas } from "@/src/config/calendario";
import { catalogo } from "@/src/config/catalogo";
import { nombresFase } from "@/src/config/guiones";
import { intencionPorEtapa } from "@/src/config/intencion";
import {
  asignarIndices,
  avisosDoloresCalendario,
  avisosLargosCalendario,
  diaDeRanura,
  doloresDisponibles,
  numeroDeFila,
  piezasPorSemanaDeTramo,
  ranurasCalendario,
  ranurasDeTramo,
  textoDia,
  topeDolor,
  validarTramo,
  type Ranura,
} from "@/src/dominio/calendario";
import {
  avisosQueSeBusca,
  esSecuencial,
  ordenRace,
  problemasDoloresEmbudo,
  puedeEditarQueSeBusca,
  validarEmbudo,
  type AvisoQueSeBusca,
} from "@/src/dominio/embudo";
import { datosVigentes } from "@/src/dominio/entrevista";
import { sinFormatoEnListas } from "@/src/dominio/formato";
import { leerFechaInicio } from "@/src/dominio/excel";
import { piezasPorRevisar } from "@/src/dominio/chequeo";
import { entrevistaCompleta, fasesSostac } from "@/src/dominio/fases";
import {
  clavesPaqueteRedactor,
  combinacionesMuestra,
  filasPorRedactar,
  frasesProhibidasEnPiezas,
  mesDeSemana,
  problemasTipo,
  problemasVozTonoMarca,
  puedeRedactar,
  validarMuestra,
  type EstadoPieza,
} from "@/src/dominio/piezas";
import {
  capasADesactualizarAlRegenerar,
  capasPlan,
  datosFaltantes,
  estadoCalendario,
  estadoVigente,
  parametrosPlan,
  puedeAprobarCapa,
  puedeAprobarTramo,
  problemaBloqueFicha,
  puedeEditarFicha,
  puedeGenerarCapa,
  bloquesFicha,
  type BloqueFicha,
  type CapaEntregable,
  type EstadoEntregable,
  type EstadosCapas,
  type ParametrosPlan,
} from "@/src/dominio/plan";
import type { DatoGuardado, EtapaRace } from "@/src/dominio/tipos";
import {
  esquemaEmbudo,
  esquemaQueSeBusca,
  type Embudo,
  type EtapaEmbudo,
  type QueSeBusca,
} from "@/src/ia/esquemas/plan-embudo";
import {
  esquemaContenidoTramo,
  esquemaEsqueleto,
  type Esqueleto,
  type FilaCalendario,
  type FilaIndexada,
} from "@/src/ia/esquemas/plan-esqueleto";
import { esquemaFicha, type Ficha } from "@/src/ia/esquemas/plan-ficha";
import { esquemaPersonas, type Persona, type Personas } from "@/src/ia/esquemas/plan-personas";
import {
  esquemaMuestra,
  esquemaPieza,
  esquemaPiezasMuestra,
  esquemaVozTonoMarca,
  tiposFormato,
  type FormatoPieza,
  type VozTonoMarca,
  type Lote,
  type Muestra,
  type Pieza,
} from "@/src/ia/esquemas/plan-pieza";
import { transmitirEstructurado, type MensajeIa, type SistemaIa } from "@/src/ia/puerta";
import type { DatoMarca, FilaPedido, Regeneracion } from "@/src/ia/prompts/plan-comun";
import * as promptEmbudo from "@/src/ia/prompts/plan-embudo";
import * as promptEsqueleto from "@/src/ia/prompts/plan-esqueleto";
import * as promptFicha from "@/src/ia/prompts/plan-ficha";
import * as promptMuestras from "@/src/ia/prompts/plan-muestras";
import * as promptPersonas from "@/src/ia/prompts/plan-personas";
import * as promptVozTonoMarca from "@/src/ia/prompts/plan-voz-tono-marca";
import type { IdTarea } from "@/src/ia/tareas";
import { faseEnCurso } from "./entrevista";

// Capas de la Fase 2 (rebanada 4, RN-41 a RN-48 y RN-57; rebanada 5, RN-49).
// Un mismo mecanismo para las 5: generar en streaming, aprobar, regenerar con
// instrucción opcional y desactualizar en cascada.

export type {
  CapaEntregable,
  Embudo,
  EstadoEntregable,
  EstadoPieza,
  Esqueleto,
  EtapaEmbudo,
  Ficha,
  FilaCalendario,
  FilaIndexada,
  FormatoPieza,
  VozTonoMarca,
  Lote,
  Muestra,
  Persona,
  Personas,
  Pieza,
  QueSeBusca,
  AvisoQueSeBusca,
};

// Contenido a medio llegar, mientras se genera.
export type Parcial<T> = T extends (infer U)[]
  ? Parcial<U>[]
  : T extends object
    ? { [K in keyof T]?: Parcial<T[K]> }
    : T;

export const nombresCapa: Record<CapaEntregable, string> = {
  FICHA: "Ficha del proyecto",
  PERSONAS: "Buyer personas",
  EMBUDO: "Embudo (RACE) e indicadores",
  ESQUELETO: "Calendario por etapas",
  MUESTRA: "Muestra de piezas",
};

const esquemas: Record<CapaEntregable, z.ZodType> = {
  FICHA: esquemaFicha,
  PERSONAS: esquemaPersonas,
  EMBUDO: esquemaEmbudo,
  ESQUELETO: esquemaEsqueleto,
  MUESTRA: esquemaMuestra,
};

const CLAVE_FECHA_INICIO = "accion.fechaInicio";
// RN-49: origen de un campo de la voz y tono de marca que sale de la ficha aprobada.
const ORIGEN_FICHA = "ficha";
// Cuántos problemas de validación se muestran en el error.
const MAX_PROBLEMAS = 5;

// --- Ayudas -----------------------------------------------------------------

export function registrarError(contexto: string, error: unknown): void {
  console.error(`Plan: ${contexto}.`, error instanceof Error ? error.message : error);
}

function mensajeDe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// RN-43 y RN-64: una capa guardada que ya no cumple el esquema de su capa
// (por ejemplo, de antes de los dolores) cuenta como desactualizada.
function estadoDe(g: EntregableGuardado): EstadoEntregable {
  return estadoVigente(g.estado, esquemas[g.capa].safeParse(g.contenido).success);
}

// RN-43 y RN-66: un tramo que ya no se puede leer cuenta como desactualizado.
function estadoTramoDe(t: TramoGuardado): EstadoEntregable {
  return estadoVigente(t.estado, esquemaContenidoTramo.safeParse(t.contenido).success);
}

// RN-41, RN-43 y RN-66: el estado de cada capa. El del calendario (ESQUELETO)
// sale de sus tramos; un esqueleto guardado de antes de los tramos no cuenta.
export function estadosDe(guardados: EntregableGuardado[], tramos: TramoGuardado[]): EstadosCapas {
  const estados: EstadosCapas = Object.fromEntries(
    guardados.filter((g) => g.capa !== "ESQUELETO").map((g) => [g.capa, estadoDe(g)]),
  );
  const calendario = estadoCalendario(tramos.map((t) => ({ estado: estadoTramoDe(t) })));
  if (calendario) estados.ESQUELETO = calendario;
  return estados;
}

// RN-66: las filas de los tramos, con su índice fijo y en el orden de la
// grilla. Con `soloAprobados`, solo las de los tramos aprobados: la muestra,
// las piezas, el chequeo y el Excel trabajan con ellas.
export function filasDelCalendario(tramos: TramoGuardado[], soloAprobados: boolean): FilaIndexada[] {
  return tramos
    .filter((t) => !soloAprobados || estadoTramoDe(t) === "APROBADA")
    .flatMap((t) => {
      const r = esquemaContenidoTramo.safeParse(t.contenido);
      return r.success ? r.data.filas : [];
    })
    .sort((a, b) => a.indice - b.indice);
}

// Lee el contenido guardado con el esquema de su capa; si no cumple, null.
function leerContenido(capa: CapaEntregable, guardados: EntregableGuardado[]): unknown {
  const guardado = guardados.find((g) => g.capa === capa);
  if (!guardado) return null;
  const r = esquemas[capa].safeParse(guardado.contenido);
  return r.success ? r.data : null;
}

// RN-42: las capas 2 a 4 leen solo capas aprobadas. Lo mismo vale para la
// muestra y las piezas.
export function aprobada<T>(capa: CapaEntregable, guardados: EntregableGuardado[], esquema: z.ZodType<T>): T {
  const guardado = guardados.find((g) => g.capa === capa);
  if (guardado?.estado !== "APROBADA") throw new Error(`Falta aprobar: ${nombresCapa[capa]}.`);
  return esquema.parse(guardado.contenido);
}

// RN-25: la entrevista está completa con el propósito de Control confirmado.
async function entrevistaEstaCompleta(proyectoId: string): Promise<boolean> {
  const { fase } = await faseEnCurso(proyectoId);
  const proposito = await obtenerProposito(proyectoId, fase);
  return entrevistaCompleta({ fase, estadoProposito: proposito?.estado ?? null });
}

export function vigentesDe(datos: DatoGuardado[]): Record<string, DatoGuardado> {
  return datosVigentes(datos);
}

// RN-45 y RN-47: descripciones de los datos de la entrevista que faltan.
function faltantes(capa: CapaEntregable, vigentes: Record<string, DatoGuardado>): string[] {
  return datosFaltantes(capa, parametrosPlan(vigentes)).map(
    (clave) => catalogo.find((c) => c.clave === clave)?.descripcion ?? clave,
  );
}

// --- Estado del plan ----------------------------------------------------------

export type CapaVista = {
  capa: CapaEntregable;
  nombre: string;
  estado: EstadoEntregable | null;
  contenido: unknown;
  instruccion: string | null;
  puedeGenerar: boolean;
  puedeAprobar: boolean;
  // RN-45 y RN-47: datos de la entrevista que faltan para generarla.
  faltan: string[];
  // RN-59: partes de "qué se busca" con tono de guion (solo el embudo).
  avisos: AvisoQueSeBusca[];
  // RN-44: "qué se busca" se edita a mano mientras el embudo es borrador.
  puedeEditar: boolean;
};

// RN-47: una fila del calendario con su N° y su día, que pone el código. El
// día va como texto: "Mar 14-ene" con fecha de inicio, "S3 · Mar" sin ella.
export type FilaConDia = FilaIndexada & { numero: number; dia: string };

// RN-66: un tramo del calendario (por ahora, una etapa completa), con sus
// filas, su estado y los avisos de dolores y de largos (RN-65), que no
// bloquean.
export type TramoVista = {
  etapa: EtapaRace;
  semanaInicio: number;
  semanaFin: number;
  // Cuántas piezas lleva: sus ranuras en la grilla.
  piezas: number;
  estado: EstadoEntregable | null;
  filas: FilaConDia[];
  instruccion: string | null;
  avisos: string[];
  puedeGenerar: boolean;
  puedeAprobar: boolean;
};

// Una fila del esqueleto con su pieza, si ya se redactó (RN-50 y RN-54).
// RN-61: la fila trae su N° y su día, que encabezan la pieza.
export type PiezaVista = {
  indiceFila: number;
  fila: FilaConDia;
  pieza: {
    contenido: Pieza | null;
    origen: string[];
    estado: EstadoPieza;
    intentosReescritura: number;
    // RN-52: el chequeo más reciente, si lo hay.
    chequeo: { intento: number; aprobado: boolean; problemas: string[] } | null;
  } | null;
};

export type MesVista = {
  mes: number;
  filas: PiezaVista[];
  // RN-50 y RN-43: filas sin pieza o con la pieza desactualizada.
  porRedactar: number;
  // RN-52: piezas redactadas que aún no se revisaron.
  porRevisar: number;
};

export type EstadoPlan = {
  nombreProyecto: string;
  entrevistaCompleta: boolean;
  // RN-47: la semana 1 empieza en la fecha de inicio de Acción.
  fechaInicio: string | null;
  capas: CapaVista[];
  // RN-66: los tramos del calendario, uno por etapa (vacío si aún no se puede).
  tramos: TramoVista[];
  // RN-66: filas de los tramos aprobados, con su índice: la muestra las nombra.
  // RN-61: con su N° y su día, que encabezan cada pieza.
  filas: FilaConDia[];
  // RN-49: se redacta con el calendario y la muestra aprobados.
  puedeRedactar: boolean;
  // RN-50: las piezas, por mes.
  meses: MesVista[];
};

function fechaInicioDe(vigentes: Record<string, DatoGuardado>): string | null {
  const dato = vigentes[CLAVE_FECHA_INICIO];
  return dato?.estado === "RESPONDIDO" && typeof dato.valor === "string" ? dato.valor : null;
}

// RN-54: el origen guardado es una lista de claves. RN-52: los problemas de
// un chequeo, una lista de textos.
export const esquemaOrigen = z.array(z.string());

// RN-50: agrupa por mes las filas del calendario con su pieza. RN-66: cada
// fila se identifica por su índice fijo.
function mesesDe(filas: FilaConDia[], piezas: Awaited<ReturnType<typeof listarPiezas>>): MesVista[] {
  const meses: MesVista[] = [];
  filas.forEach((fila) => {
    const indiceFila = fila.indice;
    const mes = mesDeSemana(fila.semana);
    let grupo = meses.find((m) => m.mes === mes);
    if (!grupo) {
      grupo = {
        mes,
        filas: [],
        porRedactar: filasPorRedactar(filas, mes, piezas).length,
        porRevisar: piezasPorRevisar(piezas, mes).length,
      };
      meses.push(grupo);
    }
    const guardada = piezas.find((p) => p.indiceFila === indiceFila);
    const contenido = guardada ? esquemaPieza.safeParse(guardada.contenido) : null;
    const origen = guardada ? esquemaOrigen.safeParse(guardada.origen) : null;
    const chequeo = guardada?.ultimoChequeo;
    const problemas = chequeo ? esquemaOrigen.safeParse(chequeo.problemas) : null;
    grupo.filas.push({
      indiceFila,
      fila,
      pieza: guardada
        ? {
            contenido: contenido?.success ? contenido.data : null,
            origen: origen?.success ? origen.data : [],
            estado: guardada.estado,
            intentosReescritura: guardada.intentosReescritura,
            chequeo: chequeo
              ? {
                  intento: chequeo.intento,
                  aprobado: chequeo.aprobado,
                  problemas: problemas?.success ? problemas.data : [],
                }
              : null,
          }
        : null,
    });
  });
  return meses.sort((a, b) => a.mes - b.mes);
}

// RN-66: la grilla del calendario, si se puede armar: con el embudo legible y
// el plazo y la frecuencia de la entrevista.
function grillaDe(embudo: Embudo | null, parametros: ParametrosPlan): Ranura[] {
  if (!embudo || parametros.semanasPlan === null || parametros.publicacionesPorSemana === null) return [];
  return ranurasCalendario({
    semanasPlan: parametros.semanasPlan,
    piezasPorSemana: parametros.publicacionesPorSemana,
    embudo: embudo.etapas,
  });
}

// RN-47: pone a cada fila su N° y su día. El día sale de la posición de su
// ranura en la semana; con fecha de inicio (AAAA-MM-DD), con su fecha real.
export function filasConDia(filas: FilaIndexada[], piezasPorSemana: number, inicio: string | null): FilaConDia[] {
  return filas.map((f) => ({
    ...f,
    numero: numeroDeFila(f.indice),
    dia: textoDia({ semana: f.semana, dia: diaDeRanura(f.indice, piezasPorSemana, diasPorPiezas), inicio }),
  }));
}

// RN-47 y RN-61: las filas de los tramos aprobados con su N° y su día, para
// la muestra y las piezas. Sin la frecuencia de publicación no se sabe el día:
// queda la semana ("S3").
function filasVista(filas: FilaIndexada[], piezasPorSemana: number | null, inicio: string | null): FilaConDia[] {
  if (piezasPorSemana !== null) return filasConDia(filas, piezasPorSemana, inicio);
  return filas.map((f) => ({ ...f, numero: numeroDeFila(f.indice), dia: `S${f.semana}` }));
}

// RN-65 y RN-66: un tramo por etapa con ranuras, guardado o por generar.
function tramosVista(p: {
  ranuras: Ranura[];
  piezasPorSemana: number | null;
  // RN-47: la fecha de inicio, si se lee como fecha completa.
  inicio: string | null;
  tramos: TramoGuardado[];
  embudo: Embudo | null;
  personas: Personas | null;
  estados: EstadosCapas;
  puedeGenerar: boolean;
}): TramoVista[] {
  const piezasPorSemana = p.piezasPorSemana;
  if (piezasPorSemana === null) return [];
  return ordenRace.flatMap((etapa) => {
    const ranuras = ranurasDeTramo(p.ranuras, etapa);
    if (ranuras.length === 0) return [];
    const guardado = p.tramos.find((t) => t.etapa === etapa);
    const estado = guardado ? estadoTramoDe(guardado) : null;
    const filas = guardado ? filasDelCalendario([guardado], false) : [];
    const dolores = p.embudo?.etapas.find((e) => e.etapa === etapa)?.dolores ?? [];
    return [
      {
        etapa,
        semanaInicio: ranuras[0].semana,
        semanaFin: ranuras[ranuras.length - 1].semana,
        piezas: ranuras.length,
        estado,
        filas: filasConDia(filas, piezasPorSemana, p.inicio),
        instruccion: guardado?.instruccion ?? null,
        avisos:
          filas.length > 0 && p.personas
            ? [
                ...avisosDoloresCalendario(filas, doloresPersonas(p.personas), dolores),
                ...avisosLargosCalendario(filas),
              ]
            : [],
        puedeGenerar: p.puedeGenerar,
        puedeAprobar: puedeAprobarTramo(estado, p.estados),
      },
    ];
  });
}

export async function estadoPlan(proyectoId: string): Promise<EstadoPlan> {
  const proyecto = await obtenerProyecto(proyectoId);
  if (!proyecto) throw new Error(`No existe el proyecto ${proyectoId}.`);
  const [completa, guardados, datos, piezas, tramos] = await Promise.all([
    entrevistaEstaCompleta(proyectoId),
    listarEntregables(proyectoId),
    listarDatosProyecto(proyectoId),
    listarPiezas(proyectoId),
    listarTramos(proyectoId),
  ]);
  const estados = estadosDe(guardados, tramos);
  const vigentes = vigentesDe(datos);
  const embudoGuardado = leerContenido("EMBUDO", guardados) as Embudo | null;
  const parametros = parametrosPlan(vigentes);
  const inicio = leerFechaInicio(vigentes[CLAVE_FECHA_INICIO]);
  const filas = filasVista(filasDelCalendario(tramos, true), parametros.publicacionesPorSemana, inicio);
  const puedeGenerarCalendario =
    faltantes("ESQUELETO", vigentes).length === 0 &&
    puedeGenerarCapa({ capa: "ESQUELETO", entrevistaCompleta: completa, estados });
  return {
    nombreProyecto: proyecto.nombre,
    entrevistaCompleta: completa,
    fechaInicio: fechaInicioDe(vigentes),
    filas,
    tramos: tramosVista({
      ranuras: grillaDe(embudoGuardado, parametros),
      piezasPorSemana: parametros.publicacionesPorSemana,
      inicio,
      tramos,
      embudo: embudoGuardado,
      personas: leerContenido("PERSONAS", guardados) as Personas | null,
      estados,
      puedeGenerar: puedeGenerarCalendario,
    }),
    puedeRedactar: puedeRedactar(estados),
    meses: mesesDe(filas, piezas),
    capas: capasPlan.map((capa) => {
      // RN-66: el calendario no se guarda como capa; su estado sale de sus tramos.
      const calendario = capa === "ESQUELETO";
      const guardado = calendario ? undefined : guardados.find((g) => g.capa === capa);
      const faltan = faltantes(capa, vigentes);
      const contenido = calendario ? null : leerContenido(capa, guardados);
      const embudo = capa === "EMBUDO" ? (contenido as Embudo | null) : null;
      return {
        capa,
        nombre: nombresCapa[capa],
        estado: calendario ? (estados.ESQUELETO ?? null) : guardado ? estadoDe(guardado) : null,
        contenido,
        avisos: embudo ? avisosQueSeBusca(embudo.etapas) : [],
        // RN-44 (excepciones): en borrador se editan "qué se busca" del embudo y
        // los bloques de la ficha.
        puedeEditar:
          (embudo !== null && puedeEditarQueSeBusca(guardado ? estadoDe(guardado) : null)) ||
          (capa === "FICHA" && contenido !== null && puedeEditarFicha(guardado ? estadoDe(guardado) : null)),
        instruccion: guardado?.instruccion ?? null,
        puedeGenerar:
          faltan.length === 0 && puedeGenerarCapa({ capa, entrevistaCompleta: completa, estados }),
        // RN-66: los tramos se aprueban uno por uno.
        puedeAprobar: !calendario && puedeAprobarCapa({ capa, estados }),
        faltan,
      };
    }),
  };
}

// --- Generar ------------------------------------------------------------------

const sinValidacion = (): string[] => [];

type Llamada = {
  tarea: IdTarea;
  versionPrompt: string;
  esquema: z.ZodType<object>;
  prompt: { sistema: SistemaIa; mensajes: MensajeIa[] };
  // Reglas de dominio de la capa (RN-45, RN-47); vacío si cumple.
  validar: (valor: object) => string[];
};

// Los parámetros ya se revisaron con datosFaltantes antes de llegar aquí.
function requerido<T>(valor: T | null): T {
  if (valor === null) throw new Error("Faltan datos de la entrevista.");
  return valor;
}

// RN-42: la ficha usa los datos vigentes y los propósitos confirmados de las
// 6 fases, nunca la conversación (RN-40).
async function llamadaFicha(proyectoId: string, regeneracion: Regeneracion): Promise<Llamada> {
  const [datos, propositos] = await Promise.all([
    listarDatosProyecto(proyectoId),
    listarPropositos(proyectoId),
  ]);
  const vigentes = Object.values(vigentesDe(datos));
  const confirmados = propositos.filter((p) => p.estado === "CONFIRMADO");
  const fases = fasesSostac.map((fase) => ({
    nombre: nombresFase[fase],
    proposito: confirmados.find((p) => p.fase === fase)?.texto ?? "(sin propósito)",
    // En el orden del catálogo.
    datos: catalogo
      .filter((c) => c.fase === fase)
      .flatMap((c) => vigentes.filter((d) => d.clave === c.clave)),
  }));
  return {
    tarea: "plan.ficha",
    versionPrompt: `${promptFicha.id}@${promptFicha.version}`,
    esquema: esquemaFicha,
    prompt: promptFicha.armarPrompt({ catalogo, fases, regeneracion }),
    // RN-64: de 4 a 8 dolores lo valida el esquema.
    validar: sinValidacion,
  };
}

// RN-45 y RN-48: el embudo sale de la ficha y las personas aprobadas, con
// las semanas y el modo que calcula el código.
function llamadaEmbudo(
  guardados: EntregableGuardado[],
  parametros: ParametrosPlan,
  regeneracion: Regeneracion,
): Llamada {
  // RN-44: los pilares y los canales llegan sin marcas de formato.
  const ficha = sinFormatoEnListas(aprobada("FICHA", guardados, esquemaFicha));
  const personas = aprobada("PERSONAS", guardados, esquemaPersonas);
  const semanasPlan = requerido(parametros.semanasPlan);
  const tieneClientes = requerido(parametros.tieneClientes);
  // RN-64 (4): los dolores de cada buyer persona, los únicos que ataca el embudo.
  const dolores = doloresPersonas(personas);
  return {
    tarea: "plan.embudo",
    versionPrompt: `${promptEmbudo.id}@${promptEmbudo.version}`,
    esquema: esquemaEmbudo,
    prompt: promptEmbudo.armarPrompt({
      ficha,
      personas,
      semanasPlan,
      secuencial: esSecuencial(tieneClientes),
      regeneracion,
    }),
    validar: (valor) => [
      ...validarEmbudo((valor as Embudo).etapas, { semanasPlan, tieneClientes, pilares: ficha.pilares }),
      ...problemasDoloresEmbudo((valor as Embudo).etapas, dolores),
    ],
  };
}

// RN-47 y RN-66: un tramo del calendario sale de la ficha, las personas y el
// embudo aprobados. El código ya repartió las ranuras: el modelo solo llena
// las de su etapa, con los dolores de esa etapa y los temas ya usados.
function llamadaTramo(p: {
  guardados: EntregableGuardado[];
  parametros: ParametrosPlan;
  fechaInicio: string | null;
  etapa: EtapaRace;
  ranuras: Ranura[];
  temasUsados: string[];
  regeneracion: Regeneracion;
}): Llamada {
  // RN-44: los pilares y los canales llegan sin marcas de formato.
  const ficha = sinFormatoEnListas(aprobada("FICHA", p.guardados, esquemaFicha));
  const personas = aprobada("PERSONAS", p.guardados, esquemaPersonas);
  const embudo = aprobada("EMBUDO", p.guardados, esquemaEmbudo);
  const tieneClientes = requerido(p.parametros.tieneClientes);
  // RN-65: los dolores de la etapa y el tope, con los dolores de las buyer personas.
  const doloresACubrir = embudo.etapas.find((e) => e.etapa === p.etapa)?.dolores ?? [];
  const tope = topeDolor(p.ranuras.length, doloresDisponibles(doloresPersonas(personas)));
  return {
    tarea: "plan.esqueleto",
    versionPrompt: `${promptEsqueleto.id}@${promptEsqueleto.version}`,
    esquema: esquemaEsqueleto,
    prompt: promptEsqueleto.armarPrompt({
      ficha,
      personas,
      embudo,
      tieneClientes,
      etapa: p.etapa,
      semanas: piezasPorSemanaDeTramo(p.ranuras),
      fechaInicio: p.fechaInicio,
      doloresACubrir,
      topeDolor: tope,
      temasUsados: p.temasUsados,
      regeneracion: p.regeneracion,
    }),
    // RN-47, RN-66 y RN-67: solo bloquean las semanas, la cantidad, la etapa,
    // las listas, el tipo, la intención y la fórmula. Los dolores y los largos
    // (RN-65) se avisan en pantalla.
    validar: (valor) =>
      validarTramo((valor as Esqueleto).filas, {
        etapa: p.etapa,
        ranuras: p.ranuras,
        pilares: ficha.pilares,
        canales: ficha.canales,
        formatos: ficha.formatos,
        personas: personas.personas.map((x) => x.nombre),
        tipos: tiposFormato,
        permitidas: intencionPorEtapa[p.etapa],
      }),
  };
}

// RN-64 y RN-65: los dolores de cada buyer persona, los únicos que pueden ir
// en el embudo y en la columna dolor del calendario.
function doloresPersonas(personas: Personas): { nombre: string; dolores: string[] }[] {
  return personas.personas.map((p) => ({ nombre: p.nombre, dolores: p.dolores }));
}

// RN-54 y RN-55 (nota 8): los datos originales de la marca que recibe el
// redactor, con su cita. Solo los que existen.
export function datosMarcaDe(vigentes: Record<string, DatoGuardado>): DatoMarca[] {
  return clavesPaqueteRedactor.flatMap((clave) => {
    const dato = vigentes[clave];
    if (!dato) return [];
    const descripcion = catalogo.find((c) => c.clave === clave)?.descripcion ?? clave;
    return [{ clave, descripcion, estado: dato.estado, valor: dato.valor, cita: dato.cita }];
  });
}

// Una fila del esqueleto como orden de trabajo. Al modelo se le muestra la
// posición desde 1.
export function filaPedidoDe(fila: FilaCalendario, indiceFila: number): FilaPedido {
  return { numero: indiceFila + 1, ...fila };
}

// Lo que devuelve una generación antes de guardarse: el flujo de parciales y
// el valor ya validado con las reglas del dominio.
type Ejecucion = {
  flujo: AsyncIterable<unknown>;
  valor: Promise<object>;
};

// Una sola llamada a la IA, validada con las reglas de su capa.
async function ejecutarLlamada(proyectoId: string, llamada: Llamada, nombre: string): Promise<Ejecucion> {
  const r = await transmitirEstructurado({
    tarea: llamada.tarea,
    proyectoId,
    versionPrompt: llamada.versionPrompt,
    esquema: llamada.esquema,
    // Se genera pocas veces por proyecto: el caché no compensa su sobrecosto.
    marcarCache: false,
    ...llamada.prompt,
  });
  const valor = r.resultado.then(({ valor }) => {
    // RN-45 y RN-47: si no cumple las reglas del dominio, no se guarda.
    const problemas = llamada.validar(valor);
    if (problemas.length > 0) throw errorDeValidacion(nombre, problemas);
    return valor;
  });
  return { flujo: r.flujo, valor };
}

// Une los parciales de varias llamadas en un solo flujo. Guarda solo el
// último parcial: cada uno trae todo lo que ha llegado hasta ese momento.
function crearCanal(): { enviar: (valor: unknown) => void; cerrar: () => void; flujo: AsyncIterable<unknown> } {
  const estado: { pendiente: { valor: unknown } | null; cerrado: boolean; despertar: (() => void) | null } = {
    pendiente: null,
    cerrado: false,
    despertar: null,
  };
  const avisar = () => {
    estado.despertar?.();
    estado.despertar = null;
  };
  async function* flujo() {
    while (true) {
      const pendiente = estado.pendiente;
      if (pendiente) {
        estado.pendiente = null;
        yield pendiente.valor;
        continue;
      }
      if (estado.cerrado) return;
      await new Promise<void>((despertar) => {
        estado.despertar = despertar;
      });
    }
  }
  return {
    enviar: (valor) => {
      estado.pendiente = { valor };
      avisar();
    },
    cerrar: () => {
      estado.cerrado = true;
      avisar();
    },
    flujo: flujo(),
  };
}

// Pasa los parciales de una llamada al canal. Si el flujo falla, el error
// llega por el resultado de la llamada.
async function reenviar(flujo: AsyncIterable<unknown>, enviar: (parcial: unknown) => void): Promise<void> {
  try {
    for await (const parcial of flujo) enviar(parcial);
  } catch {
    // El resultado de la llamada trae el error.
  }
}

// RN-49 y RN-55: la muestra sale de la ficha, las buyer personas y el
// esqueleto aprobados, más los datos de la marca, en dos llamadas (en una
// sola, el esquema era tan grande que la API no lo compilaba):
// 1. plan.vozTonoMarca escribe la voz y tono de marca. Si no cumple (cita un
//    dato ajeno o le falta el ajuste de una buyer persona), se detiene aquí.
// 2. plan.muestras escribe una pieza por combinación de canal y formato, sobre
//    la primera fila de cada una, con esa voz y tono en el prompt. Ninguna
//    pieza usa sus frases prohibidas.
async function ejecutarMuestra(
  proyectoId: string,
  guardados: EntregableGuardado[],
  tramos: TramoGuardado[],
  vigentes: Record<string, DatoGuardado>,
  regeneracion: Regeneracion,
): Promise<Ejecucion> {
  // RN-44: los pilares y los canales llegan sin marcas de formato.
  const ficha = sinFormatoEnListas(aprobada("FICHA", guardados, esquemaFicha));
  const personas = aprobada("PERSONAS", guardados, esquemaPersonas);
  // RN-49 y RN-66: las combinaciones salen de los tramos aprobados.
  const filas = filasDelCalendario(tramos, true);
  const porIndice = new Map(filas.map((f) => [f.indice, f]));
  const combinaciones = combinacionesMuestra(filas);
  const datosMarca = datosMarcaDe(vigentes);
  const origenes = [...datosMarca.map((d) => d.clave), ORIGEN_FICHA];
  // RN-44: cada llamada corrige su propia parte de la versión anterior.
  const anterior = regeneracion.anterior as Muestra | null;
  const canal = crearCanal();

  const primera = await transmitirEstructurado({
    tarea: "plan.vozTonoMarca",
    proyectoId,
    versionPrompt: `${promptVozTonoMarca.id}@${promptVozTonoMarca.version}`,
    esquema: esquemaVozTonoMarca,
    marcarCache: false,
    ...promptVozTonoMarca.armarPrompt({
      ficha,
      personas,
      datosMarca,
      regeneracion: { anterior: anterior?.vozTonoMarca ?? null, instruccion: regeneracion.instruccion },
    }),
  });
  const reenvioPrimera = reenviar(primera.flujo, (parcial) => canal.enviar({ vozTonoMarca: parcial }));

  const valor = (async (): Promise<Muestra> => {
    const { valor: vozTonoMarca } = await primera.resultado;
    await reenvioPrimera;
    const problemasVoz = problemasVozTonoMarca(
      vozTonoMarca,
      origenes,
      personas.personas.map((x) => x.nombre),
    );
    if (problemasVoz.length > 0) throw errorDeValidacion("La voz y tono de marca", problemasVoz);
    canal.enviar({ vozTonoMarca });

    const segunda = await transmitirEstructurado({
      tarea: "plan.muestras",
      proyectoId,
      versionPrompt: `${promptMuestras.id}@${promptMuestras.version}`,
      esquema: esquemaPiezasMuestra,
      marcarCache: false,
      ...promptMuestras.armarPrompt({
        ficha,
        personas,
        datosMarca,
        vozTonoMarca,
        filas: combinaciones.flatMap((i) => {
          const fila = porIndice.get(i);
          return fila ? [filaPedidoDe(fila, i)] : [];
        }),
        regeneracion: {
          anterior: anterior ? { piezas: anterior.piezas } : null,
          instruccion: regeneracion.instruccion,
        },
      }),
    });
    const reenvioSegunda = reenviar(segunda.flujo, (parcial) =>
      canal.enviar({ vozTonoMarca, ...(parcial as object) }),
    );
    const { valor: piezas } = await segunda.resultado;
    await reenvioSegunda;
    const muestra: Muestra = { vozTonoMarca, piezas: piezas.piezas };
    const problemas = [
      ...validarMuestra(
        muestra.piezas.map((p) => p.fila - 1),
        combinaciones,
      ),
      // RN-51: el tipo de cada pieza es el de su fila.
      ...problemasTipo(
        muestra.piezas.map((p) => ({ indiceFila: p.fila - 1, tipo: p.formato.tipo })),
        new Map(filas.map((f) => [f.indice, f.tipo])),
      ),
      ...frasesProhibidasEnPiezas(muestra.piezas, vozTonoMarca.prohibido),
    ];
    if (problemas.length > 0) throw errorDeValidacion(nombresCapa.MUESTRA, problemas);
    return muestra;
  })();
  valor.then(canal.cerrar, canal.cerrar);
  return { flujo: canal.flujo, valor };
}

async function prepararLlamada(
  proyectoId: string,
  // La muestra va en dos llamadas (ver ejecutarMuestra) y el calendario, por
  // tramos (ver generarTramo).
  capa: Exclude<CapaEntregable, "MUESTRA" | "ESQUELETO">,
  guardados: EntregableGuardado[],
  vigentes: Record<string, DatoGuardado>,
  regeneracion: Regeneracion,
): Promise<Llamada> {
  const parametros = parametrosPlan(vigentes);
  switch (capa) {
    case "FICHA":
      return llamadaFicha(proyectoId, regeneracion);
    case "PERSONAS":
      return {
        tarea: "plan.personas",
        versionPrompt: `${promptPersonas.id}@${promptPersonas.version}`,
        esquema: esquemaPersonas,
        prompt: promptPersonas.armarPrompt({
          ficha: sinFormatoEnListas(aprobada("FICHA", guardados, esquemaFicha)),
          regeneracion,
        }),
        // RN-64: la relación con la ficha la cuida el prompt y la valida el
        // consultor al aprobar.
        validar: sinValidacion,
      };
    case "EMBUDO":
      return llamadaEmbudo(guardados, parametros, regeneracion);
  }
}

export function errorDeValidacion(nombre: string, problemas: string[]): Error {
  const visibles = problemas.slice(0, MAX_PROBLEMAS).join(" ");
  const resto = problemas.length > MAX_PROBLEMAS ? ` (y ${problemas.length - MAX_PROBLEMAS} más)` : "";
  return new Error(`${nombre} no cumple las reglas y no se guardó: ${visibles}${resto}`);
}

export type Generacion = {
  flujo: AsyncIterable<unknown>;
  // Se cumple cuando el borrador quedó guardado.
  resultado: Promise<void>;
};

// RN-41 a RN-44: genera (o regenera) una capa en streaming. Al terminar la
// guarda como BORRADOR y deja desactualizadas las siguientes (RN-43), aunque
// nadie lea el flujo. Si llega truncada, con rechazo o inválida, no se
// guarda nada.
export async function generarCapa(
  proyectoId: string,
  capa: CapaEntregable,
  instruccion: string | null,
): Promise<Generacion> {
  // RN-66: el calendario se genera por tramos.
  if (capa === "ESQUELETO") throw new Error("El calendario se genera por etapa: genera cada tramo por separado.");
  const [completa, guardados, datos, tramos] = await Promise.all([
    entrevistaEstaCompleta(proyectoId),
    listarEntregables(proyectoId),
    listarDatosProyecto(proyectoId),
    listarTramos(proyectoId),
  ]);
  const estados = estadosDe(guardados, tramos);
  if (!puedeGenerarCapa({ capa, entrevistaCompleta: completa, estados })) {
    throw new Error(
      completa
        ? "Primero hay que aprobar la capa anterior."
        : "La entrevista todavía no está completa.",
    );
  }
  const vigentes = vigentesDe(datos);
  const faltan = faltantes(capa, vigentes);
  if (faltan.length > 0) throw new Error(`Faltan datos de la entrevista: ${faltan.join("; ")}.`);

  const limpia = instruccion?.trim() || null;
  const regeneracion: Regeneracion = { anterior: leerContenido(capa, guardados), instruccion: limpia };
  const ejecucion =
    capa === "MUESTRA"
      ? await ejecutarMuestra(proyectoId, guardados, tramos, vigentes, regeneracion)
      : await ejecutarLlamada(
          proyectoId,
          await prepararLlamada(proyectoId, capa, guardados, vigentes, regeneracion),
          nombresCapa[capa],
        );

  const resultado = ejecucion.valor.then(async (valor) => {
    // Las capas pudieron cambiar mientras se generaba: se leen de nuevo.
    const [entregables, tramosActuales] = await Promise.all([listarEntregables(proyectoId), listarTramos(proyectoId)]);
    const actuales = estadosDe(entregables, tramosActuales);
    await guardarBorrador({
      proyectoId,
      capa,
      contenido: valor,
      instruccion: limpia,
      desactualizar: capasADesactualizarAlRegenerar(capa, actuales),
    });
  });
  // Si nadie espera el resultado (el navegador se fue), se evita el rechazo suelto.
  resultado.catch((error: unknown) => registrarError("la capa no se guardó", error));

  return { flujo: ejecucion.flujo, resultado };
}

// Eventos que viajan al navegador, uno por línea (NDJSON).
export type EventoPlan =
  | { tipo: "parcial"; contenido: unknown }
  | { tipo: "fin" }
  | { tipo: "error"; mensaje: string };

const codificador = new TextEncoder();
// Como mucho un parcial cada tanto: el esqueleto puede ser largo.
const MS_ENTRE_PARCIALES = 150;

// RN-41 en streaming. Si el navegador se desconecta, la generación sigue y
// la capa se guarda igual: al recargar, se ve desde la base de datos.
export function transmitirCapa(
  proyectoId: string,
  capa: CapaEntregable,
  instruccion: string | null,
): ReadableStream<Uint8Array> {
  return transmitirGeneracion(() => generarCapa(proyectoId, capa, instruccion));
}

// --- Tramos del calendario (RN-66) ----------------------------------------------

const nombresEtapa: Record<EtapaRace, string> = {
  ALCANCE: "Alcance",
  INTERACCION: "Interacción",
  CONVERSION: "Conversión",
  FIDELIZACION: "Fidelización",
};

// RN-66: genera (o regenera) el tramo de una etapa en streaming. Al terminar
// lo guarda como BORRADOR, con el índice fijo de cada fila, y deja
// desactualizadas solo las piezas de sus ranuras y, si la muestra usa una de
// sus filas, la muestra. En un proyecto con esqueleto de antes, el primer
// tramo desactualiza la muestra y todas las piezas. Si llega truncado, con
// rechazo o inválido, no se guarda nada.
export async function generarTramo(
  proyectoId: string,
  etapa: EtapaRace,
  instruccion: string | null,
): Promise<Generacion> {
  const [completa, guardados, datos, tramos] = await Promise.all([
    entrevistaEstaCompleta(proyectoId),
    listarEntregables(proyectoId),
    listarDatosProyecto(proyectoId),
    listarTramos(proyectoId),
  ]);
  const estados = estadosDe(guardados, tramos);
  if (!puedeGenerarCapa({ capa: "ESQUELETO", entrevistaCompleta: completa, estados })) {
    throw new Error(completa ? "Primero hay que aprobar el embudo." : "La entrevista todavía no está completa.");
  }
  const vigentes = vigentesDe(datos);
  const faltan = faltantes("ESQUELETO", vigentes);
  if (faltan.length > 0) throw new Error(`Faltan datos de la entrevista: ${faltan.join("; ")}.`);

  const embudo = aprobada("EMBUDO", guardados, esquemaEmbudo);
  const ranuras = ranurasDeTramo(grillaDe(embudo, parametrosPlan(vigentes)), etapa);
  if (ranuras.length === 0) throw new Error(`La etapa ${nombresEtapa[etapa]} no tiene piezas en el calendario.`);
  const anterior = tramos.find((t) => t.etapa === etapa);
  // RN-66: los temas de los demás tramos, para no repetirlos.
  const temasUsados = filasDelCalendario(
    tramos.filter((t) => t.etapa !== etapa),
    false,
  ).map((f) => f.tema);
  const limpia = instruccion?.trim() || null;
  const filasAnteriores = anterior ? filasDelCalendario([anterior], false) : [];
  const llamada = llamadaTramo({
    guardados,
    parametros: parametrosPlan(vigentes),
    fechaInicio: fechaInicioDe(vigentes),
    etapa,
    ranuras,
    temasUsados,
    regeneracion: {
      // RN-44: la versión anterior sin los índices, que pone el código (el
      // esquema de salida los descarta).
      anterior: filasAnteriores.length ? esquemaEsqueleto.parse({ filas: filasAnteriores }) : null,
      instruccion: limpia,
    },
  });
  const ejecucion = await ejecutarLlamada(proyectoId, llamada, `El tramo de ${nombresEtapa[etapa]}`);

  const resultado = ejecucion.valor.then(async (valor) => {
    const filas = asignarIndices((valor as Esqueleto).filas, ranuras);
    const indices = ranuras.map((r) => r.indice);
    // La muestra y los tramos pudieron cambiar mientras se generaba.
    const [entregables, tramosActuales] = await Promise.all([listarEntregables(proyectoId), listarTramos(proyectoId)]);
    const muestra = leerContenido("MUESTRA", entregables) as Muestra | null;
    const usaElTramo = muestra?.piezas.some((p) => indices.includes(p.fila - 1)) ?? false;
    const legado = entregables.some((g) => g.capa === "ESQUELETO") && tramosActuales.length === 0;
    await guardarTramoBorrador({
      proyectoId,
      etapa,
      semanaInicio: ranuras[0].semana,
      semanaFin: ranuras[ranuras.length - 1].semana,
      contenido: { filas },
      instruccion: limpia,
      indices,
      desactualizarMuestra: usaElTramo || legado,
      todasLasPiezas: legado,
    });
  });
  // Si nadie espera el resultado (el navegador se fue), se evita el rechazo suelto.
  resultado.catch((error: unknown) => registrarError("el tramo no se guardó", error));

  return { flujo: ejecucion.flujo, resultado };
}

export function transmitirTramo(
  proyectoId: string,
  etapa: EtapaRace,
  instruccion: string | null,
): ReadableStream<Uint8Array> {
  return transmitirGeneracion(() => generarTramo(proyectoId, etapa, instruccion));
}

// RN-44 y RN-66: se aprueba un tramo en borrador con el embudo aprobado.
export async function aprobarTramo(proyectoId: string, etapa: EtapaRace, ahora: Date = new Date()): Promise<void> {
  const [guardados, tramos] = await Promise.all([listarEntregables(proyectoId), listarTramos(proyectoId)]);
  const tramo = tramos.find((t) => t.etapa === etapa);
  if (!tramo || !puedeAprobarTramo(estadoTramoDe(tramo), estadosDe(guardados, tramos))) {
    throw new Error("Solo se aprueba un tramo en borrador, con el embudo aprobado.");
  }
  await aprobarTramoGuardado(proyectoId, etapa, tramo.semanaInicio, ahora);
}

// Convierte una generación en NDJSON para el navegador. Lo usan las capas y
// los lotes de piezas (src/servicios/piezas.ts).
export function transmitirGeneracion(generar: () => Promise<Generacion>): ReadableStream<Uint8Array> {
  let cancelado = false;

  return new ReadableStream<Uint8Array>({
    async start(controlador) {
      const enviar = (evento: EventoPlan) => {
        if (!cancelado) controlador.enqueue(codificador.encode(`${JSON.stringify(evento)}\n`));
      };
      try {
        const g = await generar();
        let ultimo = 0;
        for await (const parcial of g.flujo) {
          // La puerta sigue consumiendo el stream y la capa se guarda igual.
          if (cancelado) break;
          const ahora = Date.now();
          if (ahora - ultimo >= MS_ENTRE_PARCIALES) {
            ultimo = ahora;
            enviar({ tipo: "parcial", contenido: parcial });
          }
        }
        await g.resultado;
        enviar({ tipo: "fin" });
      } catch (error) {
        registrarError("la generación falló", error);
        enviar({ tipo: "error", mensaje: mensajeDe(error) });
      } finally {
        if (!cancelado) controlador.close();
      }
    },
    cancel() {
      cancelado = true;
    },
  });
}

// --- Editar "qué se busca" -------------------------------------------------------

// RN-44 (excepción) y RN-45: el consultor corrige a mano "qué se busca" de
// una etapa mientras el embudo está en borrador. No cambia el estado ni
// desactualiza otras capas.
export async function editarQueSeBusca(
  proyectoId: string,
  etapa: EtapaEmbudo["etapa"],
  partes: QueSeBusca,
): Promise<void> {
  const guardado = (await listarEntregables(proyectoId)).find((g) => g.capa === "EMBUDO");
  if (!puedeEditarQueSeBusca(guardado?.estado ?? null)) {
    throw new Error("Solo se edita el embudo mientras está en borrador.");
  }
  const embudo = esquemaEmbudo.safeParse(guardado?.contenido);
  if (!embudo.success) throw new Error("El embudo guardado no se puede leer: regenéralo.");
  const limpias = esquemaQueSeBusca.safeParse(partes);
  if (!limpias.success) throw new Error("Ninguna parte de qué se busca puede quedar vacía.");
  if (!embudo.data.etapas.some((e) => e.etapa === etapa)) throw new Error(`El embudo no tiene la etapa ${etapa}.`);
  const etapas = embudo.data.etapas.map((e) => (e.etapa === etapa ? { ...e, queSeBusca: limpias.data } : e));
  await actualizarContenido(proyectoId, "EMBUDO", { etapas });
}

export { bloquesFicha };
export type { BloqueFicha };

// RN-44 (excepción): edita a mano un bloque de la ficha en borrador. Cada
// línea es una viñeta o una etiqueta; las vacías se descartan. La ficha
// entera se valida con su esquema antes de guardar (RN-64: de 4 a 8 dolores).
// Editar no cambia su estado.
export async function editarFicha(proyectoId: string, bloque: BloqueFicha, lineas: string[]): Promise<void> {
  const guardado = (await listarEntregables(proyectoId)).find((g) => g.capa === "FICHA");
  if (!puedeEditarFicha(guardado ? estadoDe(guardado) : null)) {
    throw new Error("Solo se edita la ficha mientras está en borrador.");
  }
  const ficha = esquemaFicha.parse(guardado?.contenido);
  const limpias = lineas.map((l) => l.trim()).filter((l) => l.length > 0);
  const problema = problemaBloqueFicha(bloque, limpias);
  if (problema) throw new Error(problema);
  const editada =
    bloque in ficha.secciones
      ? { ...ficha, secciones: { ...ficha.secciones, [bloque]: limpias } }
      : { ...ficha, [bloque]: limpias };
  const valida = esquemaFicha.safeParse(editada);
  if (!valida.success) throw new Error("La ficha editada no es válida: revisa el bloque.");
  await actualizarContenido(proyectoId, "FICHA", valida.data);
}

// --- Aprobar ------------------------------------------------------------------

// RN-44: se aprueba un borrador con la capa anterior aprobada.
export async function aprobarCapa(
  proyectoId: string,
  capa: CapaEntregable,
  ahora: Date = new Date(),
): Promise<void> {
  // RN-66: el calendario se aprueba tramo por tramo (aprobarTramo).
  if (capa === "ESQUELETO") throw new Error("El calendario se aprueba por tramos.");
  const [guardados, tramos] = await Promise.all([listarEntregables(proyectoId), listarTramos(proyectoId)]);
  const estados = estadosDe(guardados, tramos);
  if (!puedeAprobarCapa({ capa, estados })) {
    throw new Error("Solo se aprueba un borrador cuya capa anterior ya está aprobada.");
  }
  await aprobarEntregable(proyectoId, capa, ahora);
}
