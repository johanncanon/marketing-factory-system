import "server-only";
import { listarDatosProyecto } from "@/src/bd/datos-estructurados";
import { listarEntregables } from "@/src/bd/entregables";
import { actualizarPieza, guardarChequeo, listarPiezas, type PiezaGuardada } from "@/src/bd/piezas";
import { listarTramos } from "@/src/bd/tramos";
import {
  chequearEstructura,
  estadoTrasChequeo,
  piezasPorRevisar,
  resultadoChequeo,
} from "@/src/dominio/chequeo";
import { normalizar } from "@/src/dominio/embudo";
import { problemasTipo, puedeRedactar, validarLote, type EstadoPieza } from "@/src/dominio/piezas";
import { esquemaChequeo } from "@/src/ia/esquemas/plan-chequeo";
import { esquemaEmbudo, type Embudo } from "@/src/ia/esquemas/plan-embudo";
import type { FilaCalendario, FilaIndexada } from "@/src/ia/esquemas/plan-esqueleto";
import { sinFormatoEnListas } from "@/src/dominio/formato";
import { esquemaFicha, type Ficha } from "@/src/ia/esquemas/plan-ficha";
import { esquemaPersonas, type Personas } from "@/src/ia/esquemas/plan-personas";
import { esquemaMuestra, esquemaPieza, type Muestra, type Pieza } from "@/src/ia/esquemas/plan-pieza";
import { esquemaReescritura } from "@/src/ia/esquemas/plan-reescritura";
import { generarEstructurado } from "@/src/ia/puerta";
import { queSeBuscaComoTexto, type DatoMarca } from "@/src/ia/prompts/plan-comun";
import * as promptChequeo from "@/src/ia/prompts/plan-chequeo";
import * as promptReescritura from "@/src/ia/prompts/plan-reescritura";
import {
  aprobada,
  datosMarcaDe,
  estadosDe,
  filaPedidoDe,
  filasDelCalendario,
  registrarError,
  vigentesDe,
} from "./plan";

// Chequeo y reescritura de las piezas de un mes (rebanada 5, RN-52 y RN-53).
// Cada pieza se guarda apenas termina: si el navegador se cierra, el
// servidor sigue y lo ya hecho no se pierde.

// Piezas que se revisan a la vez (límite técnico, para no saturar la API).
const PIEZAS_A_LA_VEZ = 3;

// Una pieza que no se pudo chequear por algo técnico sigue REDACTADA.
export type ResultadoPieza = EstadoPieza;

export type ResumenRevision = { aprobadas: number; revisionHumana: number; sinRevisar: number };

export type EventoRevision =
  | { tipo: "pieza"; fila: number; estado: ResultadoPieza }
  | ({ tipo: "fin" } & ResumenRevision)
  | { tipo: "error"; mensaje: string };

// Lo que comparten todas las piezas del mes.
type Contexto = {
  proyectoId: string;
  ficha: Ficha;
  personas: Personas;
  embudo: Embudo;
  // RN-66: las filas de los tramos aprobados, por su índice fijo.
  filas: Map<number, FilaIndexada>;
  muestra: Muestra;
  datosMarca: DatoMarca[];
  piezas: PiezaGuardada[];
};

function mensajeDe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

const claveCombinacion = (canal: string, formato: string) => `${normalizar(canal)}|${normalizar(formato)}`;

// RN-52: estructura (código) más contenido (IA, tarea plan.chequeo). Guarda el chequeo.

// RN-45: lo que se busca en la etapa de la fila, como texto para el revisor.
function queSeBuscaDe(embudo: Embudo, etapa: FilaCalendario["etapa"]): string {
  const e = embudo.etapas.find((x) => x.etapa === etapa);
  return e ? queSeBuscaComoTexto(e.etapa, e.queSeBusca) : "(sin definir)";
}

// RN-66: la fila de una pieza, por su índice fijo.
function filaDe(c: Contexto, indiceFila: number): FilaIndexada {
  const fila = c.filas.get(indiceFila);
  if (!fila) throw new Error(`La fila ${indiceFila + 1} no está en un tramo aprobado del calendario.`);
  return fila;
}

async function chequear(c: Contexto, p: PiezaGuardada, pieza: Pieza, intento: number) {
  const fila = filaDe(c, p.indiceFila);
  const persona = c.personas.personas.find((x) => normalizar(x.nombre) === normalizar(fila.persona));
  if (!persona) throw new Error(`La persona "${fila.persona}" no está entre las aprobadas.`);
  const r = await generarEstructurado({
    tarea: "plan.chequeo",
    proyectoId: c.proyectoId,
    versionPrompt: `${promptChequeo.id}@${promptChequeo.version}`,
    esquema: esquemaChequeo,
    // La ficha y los datos de la marca se repiten en cada pieza.
    marcarCache: true,
    ...promptChequeo.armarPrompt({
      ficha: c.ficha,
      datosMarca: c.datosMarca,
      fila: filaPedidoDe(fila, p.indiceFila),
      persona,
      queSeBusca: queSeBuscaDe(c.embudo, fila.etapa),
      pieza,
    }),
  });
  const resultado = resultadoChequeo(chequearEstructura(pieza), r.valor);
  await guardarChequeo(p.id, { intento, ...resultado });
  return resultado;
}

// RN-53: reescribe una vez, con los problemas encontrados. El origen debe
// salir de los datos de la marca (RN-54).
async function reescribir(c: Contexto, p: PiezaGuardada, pieza: Pieza, problemas: string[]) {
  const fila = filaDe(c, p.indiceFila);
  const persona = c.personas.personas.find((x) => normalizar(x.nombre) === normalizar(fila.persona));
  if (!persona) throw new Error(`La persona "${fila.persona}" no está entre las aprobadas.`);
  const muestra = c.muestra.piezas.find((m) => {
    const f = c.filas.get(m.fila - 1);
    return f && claveCombinacion(f.canal, f.formato) === claveCombinacion(fila.canal, fila.formato);
  });
  const ganchosUsados = [
    ...c.piezas
      .filter((x) => x.id !== p.id && x.estado !== "DESACTUALIZADA")
      .flatMap((x) => {
        const r = esquemaPieza.safeParse(x.contenido);
        return r.success ? [r.data.gancho] : [];
      }),
    ...c.muestra.piezas.map((m) => m.gancho),
  ];
  const r = await generarEstructurado({
    tarea: "plan.reescritura",
    proyectoId: c.proyectoId,
    versionPrompt: `${promptReescritura.id}@${promptReescritura.version}`,
    esquema: esquemaReescritura,
    marcarCache: true,
    ...promptReescritura.armarPrompt({
      ficha: c.ficha,
      datosMarca: c.datosMarca,
      persona,
      muestra: muestra ? esquemaPieza.parse(muestra) : null,
      fila: filaPedidoDe(fila, p.indiceFila),
      pieza,
      problemas,
      ganchosUsados,
    }),
  });
  const { origen, ...contenido } = r.valor;
  // RN-51 y RN-54: el origen sale de los datos de la marca y el tipo es el de la fila.
  const ajenos = [
    ...validarLote([{ indiceFila: p.indiceFila, origen }], [p.indiceFila], c.datosMarca.map((d) => d.clave)),
    ...problemasTipo([{ indiceFila: p.indiceFila, tipo: contenido.formato.tipo }], new Map([[p.indiceFila, fila.tipo]])),
  ];
  if (ajenos.length > 0) throw new Error(ajenos.join(" "));
  return { contenido, origen };
}

// RN-52 y RN-53: chequea una pieza y, si falla, la reescribe una vez y la
// vuelve a chequear.
async function revisarPieza(c: Contexto, p: PiezaGuardada): Promise<ResultadoPieza> {
  const leida = esquemaPieza.safeParse(p.contenido);
  if (!leida.success) {
    await guardarChequeo(p.id, {
      intento: p.intentosReescritura,
      problemas: ["El contenido guardado no tiene la estructura de una pieza."],
      aprobado: false,
    });
    await actualizarPieza(p.id, { estado: "REVISION_HUMANA" });
    return "REVISION_HUMANA";
  }

  let primero;
  try {
    primero = await chequear(c, p, leida.data, p.intentosReescritura);
  } catch (error) {
    // Falla técnica del chequeo: la pieza sigue REDACTADA y se puede revisar de nuevo.
    registrarError(`el chequeo de la fila ${p.indiceFila + 1} falló`, error);
    return "REDACTADA";
  }
  const siguiente = estadoTrasChequeo(primero.aprobado, p.intentosReescritura);
  if (siguiente !== "REESCRIBIR") {
    await actualizarPieza(p.id, { estado: siguiente });
    return siguiente;
  }

  const intentos = p.intentosReescritura + 1;
  let nueva;
  try {
    nueva = await reescribir(c, p, leida.data, primero.problemas);
  } catch (error) {
    // RN-53: el intento cuenta aunque la falla sea técnica.
    registrarError(`la reescritura de la fila ${p.indiceFila + 1} falló`, error);
    await guardarChequeo(p.id, {
      intento: intentos,
      problemas: [`La reescritura falló: ${mensajeDe(error)}`],
      aprobado: false,
    });
    await actualizarPieza(p.id, { estado: "REVISION_HUMANA", intentosReescritura: intentos });
    return "REVISION_HUMANA";
  }

  let segundo;
  try {
    segundo = await chequear(c, p, nueva.contenido, intentos);
  } catch (error) {
    // Se guarda la versión reescrita sin chequear: al revisar de nuevo se
    // chequea con el intento ya gastado.
    registrarError(`el chequeo de la fila ${p.indiceFila + 1} reescrita falló`, error);
    await actualizarPieza(p.id, { estado: "REDACTADA", ...nueva, intentosReescritura: intentos });
    return "REDACTADA";
  }
  const final = estadoTrasChequeo(segundo.aprobado, intentos) === "APROBADA" ? "APROBADA" : "REVISION_HUMANA";
  await actualizarPieza(p.id, { estado: final, ...nueva, intentosReescritura: intentos });
  return final;
}

async function enParalelo<T>(items: T[], limite: number, tarea: (x: T) => Promise<void>): Promise<void> {
  let siguiente = 0;
  const trabajadores = Array.from({ length: Math.min(limite, items.length) }, async () => {
    while (siguiente < items.length) await tarea(items[siguiente++]);
  });
  await Promise.all(trabajadores);
}

// RN-52 y RN-53: revisa las piezas REDACTADA del mes. Avisa cada pieza
// terminada con `alTerminar`.
export async function revisarMes(
  proyectoId: string,
  mes: number,
  alTerminar: (evento: Extract<EventoRevision, { tipo: "pieza" }>) => void = () => {},
): Promise<ResumenRevision> {
  const [guardados, datos, piezas, tramos] = await Promise.all([
    listarEntregables(proyectoId),
    listarDatosProyecto(proyectoId),
    listarPiezas(proyectoId),
    listarTramos(proyectoId),
  ]);
  if (!puedeRedactar(estadosDe(guardados, tramos))) {
    throw new Error("Primero hay que aprobar un tramo del calendario y la muestra.");
  }
  const indices = piezasPorRevisar(piezas, mes);
  if (indices.length === 0) throw new Error(`El mes ${mes} no tiene piezas por revisar.`);

  const contexto: Contexto = {
    proyectoId,
    ficha: sinFormatoEnListas(aprobada("FICHA", guardados, esquemaFicha)),
    personas: aprobada("PERSONAS", guardados, esquemaPersonas),
    embudo: aprobada("EMBUDO", guardados, esquemaEmbudo),
    filas: new Map(filasDelCalendario(tramos, true).map((f) => [f.indice, f])),
    muestra: aprobada("MUESTRA", guardados, esquemaMuestra),
    datosMarca: datosMarcaDe(vigentesDe(datos)),
    piezas,
  };

  const resumen: ResumenRevision = { aprobadas: 0, revisionHumana: 0, sinRevisar: 0 };
  const porRevisar = piezas.filter((p) => indices.includes(p.indiceFila));
  await enParalelo(porRevisar, PIEZAS_A_LA_VEZ, async (p) => {
    const estado = await revisarPieza(contexto, p);
    if (estado === "APROBADA") resumen.aprobadas++;
    else if (estado === "REVISION_HUMANA") resumen.revisionHumana++;
    else resumen.sinRevisar++;
    alTerminar({ tipo: "pieza", fila: p.indiceFila + 1, estado });
  });
  return resumen;
}

const codificador = new TextEncoder();

// RN-52 en streaming: un evento por pieza terminada. Si el navegador se
// desconecta, la revisión sigue y cada pieza se guarda igual.
export function transmitirRevision(proyectoId: string, mes: number): ReadableStream<Uint8Array> {
  let cancelado = false;
  return new ReadableStream<Uint8Array>({
    async start(controlador) {
      const enviar = (evento: EventoRevision) => {
        if (!cancelado) controlador.enqueue(codificador.encode(`${JSON.stringify(evento)}\n`));
      };
      try {
        const resumen = await revisarMes(proyectoId, mes, enviar);
        enviar({ tipo: "fin", ...resumen });
      } catch (error) {
        registrarError("la revisión falló", error);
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
