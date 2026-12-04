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
import { listarPropositos, obtenerProposito } from "@/src/bd/propositos";
import { obtenerProyecto } from "@/src/bd/proyectos";
import { catalogo } from "@/src/config/catalogo";
import { nombresFase } from "@/src/config/guiones";
import { validarEsqueleto } from "@/src/dominio/calendario";
import {
  avisosQueSeBusca,
  esSecuencial,
  etapasActivas,
  motivosDePersona,
  problemasDoloresEmbudo,
  puedeEditarQueSeBusca,
  validarEmbudo,
  type AvisoQueSeBusca,
} from "@/src/dominio/embudo";
import { datosVigentes } from "@/src/dominio/entrevista";
import { piezasPorRevisar } from "@/src/dominio/chequeo";
import { entrevistaCompleta, fasesSostac } from "@/src/dominio/fases";
import {
  clavesPaqueteRedactor,
  combinacionesMuestra,
  filasPorRedactar,
  frasesProhibidasEnPiezas,
  mesDeSemana,
  problemasVozTonoMarca,
  puedeRedactar,
  validarMuestra,
  type EstadoPieza,
} from "@/src/dominio/piezas";
import {
  capasADesactualizarAlRegenerar,
  capasPlan,
  datosFaltantes,
  estadoVigente,
  parametrosPlan,
  puedeAprobarCapa,
  puedeGenerarCapa,
  type CapaEntregable,
  type EstadoEntregable,
  type EstadosCapas,
  type ParametrosPlan,
} from "@/src/dominio/plan";
import type { DatoGuardado } from "@/src/dominio/tipos";
import {
  esquemaEmbudo,
  esquemaQueSeBusca,
  type Embudo,
  type EtapaEmbudo,
  type QueSeBusca,
} from "@/src/ia/esquemas/plan-embudo";
import { esquemaEsqueleto, type Esqueleto, type FilaCalendario } from "@/src/ia/esquemas/plan-esqueleto";
import { esquemaFicha, type Ficha } from "@/src/ia/esquemas/plan-ficha";
import { esquemaPersonas, type Persona, type Personas } from "@/src/ia/esquemas/plan-personas";
import {
  esquemaMuestra,
  esquemaPieza,
  esquemaPiezasMuestra,
  esquemaVozTonoMarca,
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
  ESQUELETO: "Esqueleto del calendario",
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

export function estadosDe(guardados: EntregableGuardado[]): EstadosCapas {
  return Object.fromEntries(guardados.map((g) => [g.capa, estadoDe(g)]));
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

// Una fila del esqueleto con su pieza, si ya se redactó (RN-50 y RN-54).
export type PiezaVista = {
  indiceFila: number;
  fila: FilaCalendario;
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
  // Filas del esqueleto guardado (vacío si no hay): la muestra las nombra.
  filas: FilaCalendario[];
  // RN-49: se redacta con el esqueleto y la muestra aprobados.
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

// RN-50: agrupa por mes las filas del esqueleto con su pieza.
function mesesDe(filas: FilaCalendario[], piezas: Awaited<ReturnType<typeof listarPiezas>>): MesVista[] {
  const meses: MesVista[] = [];
  filas.forEach((fila, indiceFila) => {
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

export async function estadoPlan(proyectoId: string): Promise<EstadoPlan> {
  const proyecto = await obtenerProyecto(proyectoId);
  if (!proyecto) throw new Error(`No existe el proyecto ${proyectoId}.`);
  const [completa, guardados, datos, piezas] = await Promise.all([
    entrevistaEstaCompleta(proyectoId),
    listarEntregables(proyectoId),
    listarDatosProyecto(proyectoId),
    listarPiezas(proyectoId),
  ]);
  const estados = estadosDe(guardados);
  const vigentes = vigentesDe(datos);
  const esqueleto = leerContenido("ESQUELETO", guardados) as Esqueleto | null;
  const filas = esqueleto?.filas ?? [];
  return {
    nombreProyecto: proyecto.nombre,
    entrevistaCompleta: completa,
    fechaInicio: fechaInicioDe(vigentes),
    filas,
    puedeRedactar: puedeRedactar(estados),
    meses: mesesDe(filas, piezas),
    capas: capasPlan.map((capa) => {
      const guardado = guardados.find((g) => g.capa === capa);
      const faltan = faltantes(capa, vigentes);
      const contenido = leerContenido(capa, guardados);
      const embudo = capa === "EMBUDO" ? (contenido as Embudo | null) : null;
      return {
        capa,
        nombre: nombresCapa[capa],
        estado: guardado ? estadoDe(guardado) : null,
        contenido,
        avisos: embudo ? avisosQueSeBusca(embudo.etapas) : [],
        puedeEditar: embudo !== null && puedeEditarQueSeBusca(guardado ? estadoDe(guardado) : null),
        instruccion: guardado?.instruccion ?? null,
        puedeGenerar:
          faltan.length === 0 && puedeGenerarCapa({ capa, entrevistaCompleta: completa, estados }),
        puedeAprobar: puedeAprobarCapa({ capa, estados }),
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
  const ficha = aprobada("FICHA", guardados, esquemaFicha);
  const personas = aprobada("PERSONAS", guardados, esquemaPersonas);
  const semanasPlan = requerido(parametros.semanasPlan);
  const tieneClientes = requerido(parametros.tieneClientes);
  // RN-64: lo que cada buyer persona permite atacar y sus dolores.
  const doloresPersonas = personas.personas.map((p) => ({
    motivos: motivosDePersona(p),
    dolores: p.dolores,
  }));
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
      ...problemasDoloresEmbudo((valor as Embudo).etapas, doloresPersonas),
    ],
  };
}

// RN-47: el esqueleto sale de la ficha, las personas y el embudo aprobados.
// El código arma la tabla de semanas para que el modelo no la calcule.
function llamadaEsqueleto(
  guardados: EntregableGuardado[],
  parametros: ParametrosPlan,
  fechaInicio: string | null,
  regeneracion: Regeneracion,
): Llamada {
  const ficha = aprobada("FICHA", guardados, esquemaFicha);
  const personas = aprobada("PERSONAS", guardados, esquemaPersonas);
  const embudo = aprobada("EMBUDO", guardados, esquemaEmbudo);
  const semanasPlan = requerido(parametros.semanasPlan);
  const publicacionesPorSemana = requerido(parametros.publicacionesPorSemana);
  const tieneClientes = requerido(parametros.tieneClientes);
  const semanas = Array.from({ length: semanasPlan }, (_, i) => ({
    semana: i + 1,
    piezas: publicacionesPorSemana,
    etapas: etapasActivas(embudo.etapas, i + 1).map((e) => ({ etapa: e.etapa, peso: e.peso })),
  }));
  return {
    tarea: "plan.esqueleto",
    versionPrompt: `${promptEsqueleto.id}@${promptEsqueleto.version}`,
    esquema: esquemaEsqueleto,
    prompt: promptEsqueleto.armarPrompt({
      ficha,
      personas,
      embudo,
      tieneClientes,
      semanas,
      fechaInicio,
      regeneracion,
    }),
    validar: (valor) =>
      validarEsqueleto((valor as Esqueleto).filas, {
        semanasPlan,
        publicacionesPorSemana,
        embudo: embudo.etapas,
        pilares: ficha.pilares,
        canales: ficha.canales,
        formatos: ficha.formatos,
        personas: personas.personas.map((x) => x.nombre),
      }),
  };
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
  vigentes: Record<string, DatoGuardado>,
  regeneracion: Regeneracion,
): Promise<Ejecucion> {
  const ficha = aprobada("FICHA", guardados, esquemaFicha);
  const personas = aprobada("PERSONAS", guardados, esquemaPersonas);
  const esqueleto = aprobada("ESQUELETO", guardados, esquemaEsqueleto);
  const combinaciones = combinacionesMuestra(esqueleto.filas);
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
        filas: combinaciones.map((i) => filaPedidoDe(esqueleto.filas[i], i)),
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
  // La muestra va en dos llamadas: ver ejecutarMuestra.
  capa: Exclude<CapaEntregable, "MUESTRA">,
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
          ficha: aprobada("FICHA", guardados, esquemaFicha),
          regeneracion,
        }),
        // RN-64: la relación con la ficha la cuida el prompt y la valida el
        // consultor al aprobar.
        validar: sinValidacion,
      };
    case "EMBUDO":
      return llamadaEmbudo(guardados, parametros, regeneracion);
    case "ESQUELETO":
      return llamadaEsqueleto(guardados, parametros, fechaInicioDe(vigentes), regeneracion);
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
  const [completa, guardados, datos] = await Promise.all([
    entrevistaEstaCompleta(proyectoId),
    listarEntregables(proyectoId),
    listarDatosProyecto(proyectoId),
  ]);
  const estados = estadosDe(guardados);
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
      ? await ejecutarMuestra(proyectoId, guardados, vigentes, regeneracion)
      : await ejecutarLlamada(
          proyectoId,
          await prepararLlamada(proyectoId, capa, guardados, vigentes, regeneracion),
          nombresCapa[capa],
        );

  const resultado = ejecucion.valor.then(async (valor) => {
    // Las capas pudieron cambiar mientras se generaba: se leen de nuevo.
    const actuales = estadosDe(await listarEntregables(proyectoId));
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

// --- Aprobar ------------------------------------------------------------------

// RN-44: se aprueba un borrador con la capa anterior aprobada.
export async function aprobarCapa(
  proyectoId: string,
  capa: CapaEntregable,
  ahora: Date = new Date(),
): Promise<void> {
  const estados = estadosDe(await listarEntregables(proyectoId));
  if (!puedeAprobarCapa({ capa, estados })) {
    throw new Error("Solo se aprueba un borrador cuya capa anterior ya está aprobada.");
  }
  await aprobarEntregable(proyectoId, capa, ahora);
}
