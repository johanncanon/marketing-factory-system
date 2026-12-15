import "server-only";
import { listarDatosProyecto } from "@/src/bd/datos-estructurados";
import { listarEntregables } from "@/src/bd/entregables";
import { listarPiezas, type PiezaGuardada } from "@/src/bd/piezas";
import { listarPropositos } from "@/src/bd/propositos";
import { obtenerProyecto } from "@/src/bd/proyectos";
import { listarTramos } from "@/src/bd/tramos";
import { etapasRace } from "@/src/config/etapas-race";
import { nombresFase } from "@/src/config/guiones";
import {
  CLAVE_FECHA_INICIO,
  etapasDelCalendario,
  fechaDeSemana,
  hojasDe,
  leerFechaInicio,
  modulosDisponibles,
  modulosExcel,
  modulosNoDisponibles,
  nombreArchivoExcel,
  nombresModulo,
  type ModuloExcel,
} from "@/src/dominio/excel";
import { fasesSostac } from "@/src/dominio/fases";
import { parametrosPlan } from "@/src/dominio/plan";
import { armarLibro, type FilaExcel, type MuestraExcel, type PiezaExcel } from "@/src/excel/libro";
import { esquemaEmbudo } from "@/src/ia/esquemas/plan-embudo";
import type { EtapaRace } from "@/src/dominio/tipos";
import { esquemaFicha } from "@/src/ia/esquemas/plan-ficha";
import { esquemaPersonas } from "@/src/ia/esquemas/plan-personas";
import { esquemaMuestra, esquemaPieza } from "@/src/ia/esquemas/plan-pieza";
import { aprobada, estadosDe, filasConDia, filasDelCalendario, vigentesDe } from "./plan";
import type { EntregableGuardado } from "@/src/bd/entregables";
import type { TramoGuardado } from "@/src/bd/tramos";

// Descarga del plan en Excel por módulos (rebanada 6, RN-60 a RN-62). Solo
// lee lo que ya existe: no cambia capas ni piezas.

export type { ModuloExcel };

// Pedido que no se puede atender (módulo no disponible o fecha inválida).
export class ErrorExcel extends Error {}

export type OpcionesExcel = {
  // RN-62: módulos que se ofrecen; vacío si el embudo no está aprobado.
  disponibles: ModuloExcel[];
  // RN-62: fecha para prellenar el campo (AAAA-MM-DD), si se pudo leer.
  fechaInicio: string | null;
  // RN-62 y RN-66: etapas que ya están en el calendario y las pendientes, por
  // su nombre visible.
  etapasCalendario: { incluidas: string[]; pendientes: string[] };
  // RN-62: con la muestra aprobada, toda descarga trae la voz y tono de marca.
  conVozTonoMarca: boolean;
};

// RN-62 y RN-66: las etapas del embudo aprobado con su tramo aprobado y las
// que faltan. Sin el embudo aprobado, ninguna.
function etapasDe(guardados: EntregableGuardado[], tramos: TramoGuardado[]) {
  const embudo = guardados.find((g) => g.capa === "EMBUDO");
  const etapas = embudo?.estado === "APROBADA" ? esquemaEmbudo.safeParse(embudo.contenido) : null;
  const aprobadas = [...new Set(filasDelCalendario(tramos, true).map((f) => f.etapa))];
  return etapasDelCalendario(etapas?.success ? etapas.data.etapas.map((e) => e.etapa) : [], aprobadas);
}

const nombres = (etapas: EtapaRace[]) => etapas.map((e) => etapasRace[e].nombre);

export async function opcionesExcel(proyectoId: string): Promise<OpcionesExcel> {
  const [guardados, piezas, datos, tramos] = await Promise.all([
    listarEntregables(proyectoId),
    listarPiezas(proyectoId),
    listarDatosProyecto(proyectoId),
    listarTramos(proyectoId),
  ]);
  const estados = estadosDe(guardados, tramos);
  const etapas = etapasDe(guardados, tramos);
  return {
    disponibles: modulosDisponibles({ estados, piezas }),
    fechaInicio: leerFechaInicio(vigentesDe(datos)[CLAVE_FECHA_INICIO]),
    etapasCalendario: { incluidas: nombres(etapas.incluidas), pendientes: nombres(etapas.pendientes) },
    conVozTonoMarca: estados.MUESTRA === "APROBADA",
  };
}

// RN-61: todas las piezas vigentes, aunque no estén revisadas. RN-66: cada
// pieza encuentra su fila por su índice fijo; regenerar un tramo desactualiza
// las piezas de sus filas (RN-43). El origen, el estado y el chequeo no van:
// quedan en la app.
function piezasExcel(piezas: PiezaGuardada[], filas: Map<number, FilaExcel>): PiezaExcel[] {
  return piezas.flatMap((p) => {
    const fila = filas.get(p.indiceFila);
    if (p.estado === "DESACTUALIZADA" || !fila) return [];
    const contenido = esquemaPieza.safeParse(p.contenido);
    return [{ fila, pieza: contenido.success ? contenido.data : null }];
  });
}

// RN-60 a RN-62: arma el archivo con los módulos pedidos. Esencial va
// siempre. La fecha (AAAA-MM-DD) es opcional; hoy da la fecha del nombre.
export async function generarExcel(
  proyectoId: string,
  pedido: { modulos: ModuloExcel[]; fecha: string | null; hoy: Date },
): Promise<{ nombre: string; contenido: Uint8Array }> {
  const proyecto = await obtenerProyecto(proyectoId);
  if (!proyecto) throw new ErrorExcel(`No existe el proyecto ${proyectoId}.`);
  const [guardados, piezas, propositos, tramos, datos] = await Promise.all([
    listarEntregables(proyectoId),
    listarPiezas(proyectoId),
    listarPropositos(proyectoId),
    listarTramos(proyectoId),
    listarDatosProyecto(proyectoId),
  ]);
  const estados = estadosDe(guardados, tramos);

  const disponibles = modulosDisponibles({ estados, piezas });
  if (!disponibles.includes("ESENCIAL")) {
    throw new ErrorExcel("El Excel se descarga cuando el embudo esté aprobado.");
  }
  const modulos = modulosExcel.filter((m) => m === "ESENCIAL" || pedido.modulos.includes(m));
  const faltan = modulosNoDisponibles(modulos, disponibles);
  if (faltan.length > 0) {
    throw new ErrorExcel(`No está disponible: ${faltan.map((m) => nombresModulo[m]).join(", ")}.`);
  }
  const fecha = pedido.fecha;
  if (fecha !== null && fechaDeSemana(fecha, 1) === null) throw new ErrorExcel("La fecha no es válida.");

  const hojas = hojasDe(modulos, estados.MUESTRA === "APROBADA");
  // RN-62 y RN-66: el calendario son las filas de los tramos aprobados.
  const aprobadas = filasDelCalendario(tramos, true);

  const etapas = aprobada("EMBUDO", guardados, esquemaEmbudo).etapas;
  // RN-47, RN-61 y RN-62: cada fila con su N° y su día (en el calendario, las
  // piezas y la muestra); con fecha, la fecha real de ese día. El día sale de
  // cuántas piezas lleva la semana (accion.frecuencia).
  const piezasPorSemana = parametrosPlan(vigentesDe(datos)).publicacionesPorSemana;
  const conFilas = hojas.some((h) => h === "CALENDARIO" || h === "PIEZAS" || h === "MUESTRA");
  if (conFilas && piezasPorSemana === null) {
    throw new ErrorExcel("Falta la frecuencia de publicación de la entrevista para armar el calendario.");
  }
  const conDia = conFilas && piezasPorSemana !== null ? filasConDia(aprobadas, piezasPorSemana, fecha) : [];
  const filas = new Map(conDia.map((f) => [f.indice, f]));
  const calendario = hojas.includes("CALENDARIO") ? conDia : [];

  const muestra: MuestraExcel[] = hojas.includes("MUESTRA")
    ? aprobada("MUESTRA", guardados, esquemaMuestra).piezas.flatMap(({ fila: numero, ...pieza }) => {
        const fila = filas.get(numero - 1);
        return fila ? [{ fila, pieza }] : [];
      })
    : [];

  const contenido = await armarLibro(
    {
      ficha: aprobada("FICHA", guardados, esquemaFicha),
      // RN-42: los propósitos confirmados, en el orden de SOSTAC.
      propositos: fasesSostac.flatMap((fase) => {
        const p = propositos.find((x) => x.fase === fase && x.estado === "CONFIRMADO");
        return p ? [{ fase: nombresFase[fase], texto: p.texto }] : [];
      }),
      personas: aprobada("PERSONAS", guardados, esquemaPersonas).personas,
      // RN-62: con la muestra aprobada, su voz y tono de marca.
      vozTonoMarca: hojas.includes("VOZ_TONO_MARCA") ? aprobada("MUESTRA", guardados, esquemaMuestra).vozTonoMarca : null,
      etapas,
      calendario,
      etapasCalendario: etapasDe(guardados, tramos),
      muestra,
      piezas: hojas.includes("PIEZAS") ? piezasExcel(piezas, filas) : [],
    },
    hojas,
  );

  return { nombre: nombreArchivoExcel({ proyecto: proyecto.nombre, modulos, hoy: pedido.hoy }), contenido };
}
