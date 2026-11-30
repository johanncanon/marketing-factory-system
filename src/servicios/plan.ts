import "server-only";
import type { z } from "zod";
import { listarDatosProyecto } from "@/src/bd/datos-estructurados";
import {
  aprobarEntregable,
  guardarBorrador,
  listarEntregables,
  type EntregableGuardado,
} from "@/src/bd/entregables";
import { listarPropositos, obtenerProposito } from "@/src/bd/propositos";
import { obtenerProyecto } from "@/src/bd/proyectos";
import { catalogo } from "@/src/config/catalogo";
import { nombresFase } from "@/src/config/guiones";
import { validarEsqueleto } from "@/src/dominio/calendario";
import { esSecuencial, etapasActivas, validarEmbudo } from "@/src/dominio/embudo";
import { datosVigentes } from "@/src/dominio/entrevista";
import { entrevistaCompleta, fasesSostac } from "@/src/dominio/fases";
import {
  capasADesactualizarAlRegenerar,
  capasPlan,
  datosFaltantes,
  parametrosPlan,
  puedeAprobarCapa,
  puedeGenerarCapa,
  type CapaEntregable,
  type EstadoEntregable,
  type EstadosCapas,
  type ParametrosPlan,
} from "@/src/dominio/plan";
import type { DatoGuardado } from "@/src/dominio/tipos";
import { esquemaEmbudo, type Embudo, type EtapaEmbudo } from "@/src/ia/esquemas/plan-embudo";
import { esquemaEsqueleto, type Esqueleto, type FilaCalendario } from "@/src/ia/esquemas/plan-esqueleto";
import { esquemaFicha, type Ficha } from "@/src/ia/esquemas/plan-ficha";
import { esquemaPersonas, type Persona, type Personas } from "@/src/ia/esquemas/plan-personas";
import { transmitirEstructurado, type MensajeIa, type SistemaIa } from "@/src/ia/puerta";
import type { Regeneracion } from "@/src/ia/prompts/plan-comun";
import * as promptEmbudo from "@/src/ia/prompts/plan-embudo";
import * as promptEsqueleto from "@/src/ia/prompts/plan-esqueleto";
import * as promptFicha from "@/src/ia/prompts/plan-ficha";
import * as promptPersonas from "@/src/ia/prompts/plan-personas";
import type { IdTarea } from "@/src/ia/tareas";
import { faseEnCurso } from "./entrevista";

// Capas de la Fase 2 (rebanada 4, RN-41 a RN-48 y RN-57). Un mismo mecanismo
// para las 4: generar en streaming, aprobar, regenerar con instrucción
// opcional y desactualizar en cascada.

export type {
  CapaEntregable,
  Embudo,
  Esqueleto,
  EstadoEntregable,
  EtapaEmbudo,
  Ficha,
  FilaCalendario,
  Persona,
  Personas,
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
};

const esquemas: Record<CapaEntregable, z.ZodType> = {
  FICHA: esquemaFicha,
  PERSONAS: esquemaPersonas,
  EMBUDO: esquemaEmbudo,
  ESQUELETO: esquemaEsqueleto,
};

const CLAVE_FECHA_INICIO = "accion.fechaInicio";
// Cuántos problemas de validación se muestran en el error.
const MAX_PROBLEMAS = 5;

// --- Ayudas -----------------------------------------------------------------

function registrarError(contexto: string, error: unknown): void {
  console.error(`Plan: ${contexto}.`, error instanceof Error ? error.message : error);
}

function mensajeDe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function estadosDe(guardados: EntregableGuardado[]): EstadosCapas {
  return Object.fromEntries(guardados.map((g) => [g.capa, g.estado]));
}

// Lee el contenido guardado con el esquema de su capa; si no cumple, null.
function leerContenido(capa: CapaEntregable, guardados: EntregableGuardado[]): unknown {
  const guardado = guardados.find((g) => g.capa === capa);
  if (!guardado) return null;
  const r = esquemas[capa].safeParse(guardado.contenido);
  return r.success ? r.data : null;
}

// RN-42: las capas 2 a 4 leen solo capas aprobadas.
function aprobada<T>(capa: CapaEntregable, guardados: EntregableGuardado[], esquema: z.ZodType<T>): T {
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

function vigentesDe(datos: DatoGuardado[]): Record<string, DatoGuardado> {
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
};

export type EstadoPlan = {
  nombreProyecto: string;
  entrevistaCompleta: boolean;
  // RN-47: la semana 1 empieza en la fecha de inicio de Acción.
  fechaInicio: string | null;
  capas: CapaVista[];
};

function fechaInicioDe(vigentes: Record<string, DatoGuardado>): string | null {
  const dato = vigentes[CLAVE_FECHA_INICIO];
  return dato?.estado === "RESPONDIDO" && typeof dato.valor === "string" ? dato.valor : null;
}

export async function estadoPlan(proyectoId: string): Promise<EstadoPlan> {
  const proyecto = await obtenerProyecto(proyectoId);
  if (!proyecto) throw new Error(`No existe el proyecto ${proyectoId}.`);
  const [completa, guardados, datos] = await Promise.all([
    entrevistaEstaCompleta(proyectoId),
    listarEntregables(proyectoId),
    listarDatosProyecto(proyectoId),
  ]);
  const estados = estadosDe(guardados);
  const vigentes = vigentesDe(datos);
  return {
    nombreProyecto: proyecto.nombre,
    entrevistaCompleta: completa,
    fechaInicio: fechaInicioDe(vigentes),
    capas: capasPlan.map((capa) => {
      const guardado = guardados.find((g) => g.capa === capa);
      const faltan = faltantes(capa, vigentes);
      return {
        capa,
        nombre: nombresCapa[capa],
        estado: guardado?.estado ?? null,
        contenido: leerContenido(capa, guardados),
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

type Llamada = {
  tarea: IdTarea;
  versionPrompt: string;
  esquema: z.ZodType<object>;
  prompt: { sistema: SistemaIa; mensajes: MensajeIa[] };
  // Reglas de dominio de la capa (RN-45, RN-47); vacío si cumple.
  validar: (valor: object) => string[];
};

const sinValidacion = (): string[] => [];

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
  const fases = fasesSostac.map((fase) => ({
    nombre: nombresFase[fase],
    proposito: propositos.find((p) => p.fase === fase && p.estado === "CONFIRMADO")?.texto ?? "(sin propósito)",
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
  const semanasPlan = requerido(parametros.semanasPlan);
  const tieneClientes = requerido(parametros.tieneClientes);
  return {
    tarea: "plan.embudo",
    versionPrompt: `${promptEmbudo.id}@${promptEmbudo.version}`,
    esquema: esquemaEmbudo,
    prompt: promptEmbudo.armarPrompt({
      ficha,
      personas: aprobada("PERSONAS", guardados, esquemaPersonas),
      semanasPlan,
      secuencial: esSecuencial(tieneClientes),
      regeneracion,
    }),
    validar: (valor) =>
      validarEmbudo((valor as Embudo).etapas, { semanasPlan, tieneClientes, pilares: ficha.pilares }),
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

async function prepararLlamada(
  proyectoId: string,
  capa: CapaEntregable,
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
        validar: sinValidacion,
      };
    case "EMBUDO":
      return llamadaEmbudo(guardados, parametros, regeneracion);
    case "ESQUELETO":
      return llamadaEsqueleto(guardados, parametros, fechaInicioDe(vigentes), regeneracion);
  }
}

function errorDeValidacion(capa: CapaEntregable, problemas: string[]): Error {
  const visibles = problemas.slice(0, MAX_PROBLEMAS).join(" ");
  const resto = problemas.length > MAX_PROBLEMAS ? ` (y ${problemas.length - MAX_PROBLEMAS} más)` : "";
  return new Error(`${nombresCapa[capa]} no cumple las reglas y no se guardó: ${visibles}${resto}`);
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
  const llamada = await prepararLlamada(proyectoId, capa, guardados, vigentes, regeneracion);

  const r = await transmitirEstructurado({
    tarea: llamada.tarea,
    proyectoId,
    versionPrompt: llamada.versionPrompt,
    esquema: llamada.esquema,
    // Se genera pocas veces por proyecto: el caché no compensa su sobrecosto.
    marcarCache: false,
    ...llamada.prompt,
  });

  const resultado = r.resultado.then(async ({ valor }) => {
    // RN-45 y RN-47: si no cumple las reglas del dominio, no se guarda.
    const problemas = llamada.validar(valor);
    if (problemas.length > 0) throw errorDeValidacion(capa, problemas);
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

  return { flujo: r.flujo, resultado };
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
  let cancelado = false;

  return new ReadableStream<Uint8Array>({
    async start(controlador) {
      const enviar = (evento: EventoPlan) => {
        if (!cancelado) controlador.enqueue(codificador.encode(`${JSON.stringify(evento)}\n`));
      };
      try {
        const g = await generarCapa(proyectoId, capa, instruccion);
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
