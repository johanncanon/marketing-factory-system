import "server-only";
import { listarDatosProyecto } from "@/src/bd/datos-estructurados";
import { listarEntregables, type EntregableGuardado } from "@/src/bd/entregables";
import { listarPiezas, type PiezaGuardada } from "@/src/bd/piezas";
import { listarPropositos } from "@/src/bd/propositos";
import { obtenerProyecto } from "@/src/bd/proyectos";
import { nombresFase } from "@/src/config/guiones";
import {
  CLAVE_FECHA_INICIO,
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
import { armarLibro, type MuestraExcel, type PiezaExcel } from "@/src/excel/libro";
import { esquemaEmbudo } from "@/src/ia/esquemas/plan-embudo";
import { esquemaEsqueleto, type FilaCalendario } from "@/src/ia/esquemas/plan-esqueleto";
import { esquemaFicha } from "@/src/ia/esquemas/plan-ficha";
import { esquemaPersonas } from "@/src/ia/esquemas/plan-personas";
import { esquemaMuestra, esquemaPieza } from "@/src/ia/esquemas/plan-pieza";
import { aprobada, esquemaOrigen, estadosDe, vigentesDe } from "./plan";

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
};

export async function opcionesExcel(proyectoId: string): Promise<OpcionesExcel> {
  const [guardados, piezas, datos] = await Promise.all([
    listarEntregables(proyectoId),
    listarPiezas(proyectoId),
    listarDatosProyecto(proyectoId),
  ]);
  return {
    disponibles: modulosDisponibles({ estados: estadosDe(guardados), piezas }),
    fechaInicio: leerFechaInicio(vigentesDe(datos)[CLAVE_FECHA_INICIO]),
  };
}

// Filas del esqueleto guardado, cualquiera sea su estado. Las piezas
// vigentes siempre son de este esqueleto: regenerarlo las desactualiza (RN-43).
function filasEsqueleto(guardados: EntregableGuardado[]): FilaCalendario[] {
  const r = esquemaEsqueleto.safeParse(guardados.find((g) => g.capa === "ESQUELETO")?.contenido);
  return r.success ? r.data.filas : [];
}

// RN-61: todas las piezas vigentes, aunque no estén revisadas.
function piezasExcel(piezas: PiezaGuardada[], filas: FilaCalendario[]): PiezaExcel[] {
  return piezas.flatMap((p) => {
    const fila = filas[p.indiceFila];
    if (p.estado === "DESACTUALIZADA" || !fila) return [];
    const contenido = esquemaPieza.safeParse(p.contenido);
    const origen = esquemaOrigen.safeParse(p.origen);
    const problemas = p.ultimoChequeo ? esquemaOrigen.safeParse(p.ultimoChequeo.problemas) : null;
    return [
      {
        numero: p.indiceFila + 1,
        fila,
        pieza: contenido.success ? contenido.data : null,
        origen: origen.success ? origen.data : [],
        estado: p.estado,
        chequeo: p.ultimoChequeo
          ? { aprobado: p.ultimoChequeo.aprobado, problemas: problemas?.success ? problemas.data : [] }
          : null,
      },
    ];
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
  const [guardados, piezas, propositos] = await Promise.all([
    listarEntregables(proyectoId),
    listarPiezas(proyectoId),
    listarPropositos(proyectoId),
  ]);
  const estados = estadosDe(guardados);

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
  const filas = filasEsqueleto(guardados);

  const calendario = hojas.includes("CALENDARIO")
    ? aprobada("ESQUELETO", guardados, esquemaEsqueleto).filas.map((f) => ({
        ...f,
        inicioSemana: fecha ? fechaDeSemana(fecha, f.semana) : null,
      }))
    : [];

  const muestra: MuestraExcel[] = hojas.includes("MUESTRA")
    ? aprobada("MUESTRA", guardados, esquemaMuestra).piezas.flatMap(({ fila: numero, ...pieza }) => {
        const fila = filas[numero - 1];
        return fila ? [{ numero, fila, pieza }] : [];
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
      etapas: aprobada("EMBUDO", guardados, esquemaEmbudo).etapas,
      calendario,
      conFecha: fecha !== null,
      muestra,
      piezas: hojas.includes("PIEZAS") ? piezasExcel(piezas, filas) : [],
    },
    hojas,
  );

  return { nombre: nombreArchivoExcel({ proyecto: proyecto.nombre, modulos, hoy: pedido.hoy }), contenido };
}
