import "server-only";
import { listarDatosProyecto } from "@/src/bd/datos-estructurados";
import { listarEntregables } from "@/src/bd/entregables";
import { guardarPiezas, listarPiezas } from "@/src/bd/piezas";
import { listarTramos } from "@/src/bd/tramos";
import { normalizar } from "@/src/dominio/embudo";
import { filasPorRedactar, problemasTipo, puedeRedactar, validarLote } from "@/src/dominio/piezas";
import { sinFormatoEnListas } from "@/src/dominio/formato";
import { esquemaFicha } from "@/src/ia/esquemas/plan-ficha";
import { esquemaPersonas } from "@/src/ia/esquemas/plan-personas";
import { esquemaLote, esquemaMuestra, esquemaPieza, type Lote } from "@/src/ia/esquemas/plan-pieza";
import { transmitirEstructurado } from "@/src/ia/puerta";
import * as promptPiezas from "@/src/ia/prompts/plan-piezas";
import {
  aprobada,
  datosMarcaDe,
  errorDeValidacion,
  estadosDe,
  filaPedidoDe,
  filasDelCalendario,
  registrarError,
  transmitirGeneracion,
  vigentesDe,
  type Generacion,
} from "./plan";

// Redacción de piezas por mes (rebanada 5, RN-50, RN-54 y RN-55). Sigue el
// mismo patrón que las capas: streaming, y al terminar se valida y se guarda
// aunque el navegador se haya cerrado.

// RN-55: el trato con los clientes, de la entrevista (estrategia.tratoMarca).
const CLAVE_TRATO_MARCA = "estrategia.tratoMarca";

// RN-50: redacta las filas del mes que no tienen pieza (o la tienen
// desactualizada), con los ganchos ya usados. Si la respuesta llega
// truncada, con rechazo o inválida, no se guarda nada.
export async function redactarMes(proyectoId: string, mes: number): Promise<Generacion> {
  const [guardados, datos, piezas, tramos] = await Promise.all([
    listarEntregables(proyectoId),
    listarDatosProyecto(proyectoId),
    listarPiezas(proyectoId),
    listarTramos(proyectoId),
  ]);
  if (!puedeRedactar(estadosDe(guardados, tramos))) {
    throw new Error("Primero hay que aprobar un tramo del calendario y la muestra.");
  }
  // RN-66: se redactan las filas de los tramos aprobados, por su índice fijo.
  const filas = filasDelCalendario(tramos, true);
  const porIndice = new Map(filas.map((f) => [f.indice, f]));
  const muestra = aprobada("MUESTRA", guardados, esquemaMuestra);
  const pedidas = filasPorRedactar(filas, mes, piezas);
  if (pedidas.length === 0) throw new Error(`El mes ${mes} no tiene piezas por redactar.`);

  // RN-54 y RN-55: los datos de la marca son el origen posible de cada pieza.
  const vigentes = vigentesDe(datos);
  const datosMarca = datosMarcaDe(vigentes);
  if (datosMarca.length === 0) {
    throw new Error("Faltan los datos de la marca (tono, trato, propuesta de valor o productos).");
  }

  // RN-50: los ganchos de las piezas vigentes y los de la muestra.
  const ganchosUsados = [
    ...piezas
      .filter((p) => p.estado !== "DESACTUALIZADA")
      .flatMap((p) => {
        const r = esquemaPieza.safeParse(p.contenido);
        return r.success ? [r.data.gancho] : [];
      }),
    ...muestra.piezas.map((p) => p.gancho),
  ];

  // RN-55: la tarjeta de voz sale de la voz y tono de marca aprobada y del
  // trato; el tono de cada fila, del ajuste de su buyer persona.
  const voz = muestra.vozTonoMarca;
  const trato = vigentes[CLAVE_TRATO_MARCA];
  const tonoDe = (persona: string) =>
    voz.ajustePorPersona.find((a) => normalizar(a.persona) === normalizar(persona))?.ajuste ?? null;

  const r = await transmitirEstructurado({
    tarea: "plan.piezas",
    proyectoId,
    versionPrompt: `${promptPiezas.id}@${promptPiezas.version}`,
    esquema: esquemaLote,
    // El paquete se repite en cada mes: vale la pena el caché.
    marcarCache: true,
    ...promptPiezas.armarPrompt({
      ficha: sinFormatoEnListas(aprobada("FICHA", guardados, esquemaFicha)),
      personas: aprobada("PERSONAS", guardados, esquemaPersonas),
      datosMarca,
      muestra: muestra.piezas.map(({ fila, ...pieza }) => {
        const f = porIndice.get(fila - 1);
        return { canal: f?.canal ?? "", formato: f?.formato ?? "", pieza };
      }),
      vozTonoMarca: voz,
      trato: trato?.estado === "RESPONDIDO" && typeof trato.valor === "string" ? trato.valor : null,
      filas: pedidas.flatMap((i) => {
        const fila = porIndice.get(i);
        return fila ? [{ fila: filaPedidoDe(fila, i), tono: tonoDe(fila.persona) }] : [];
      }),
      ganchosUsados,
    }),
  });

  const resultado = r.resultado.then(async ({ valor }: { valor: Lote }) => {
    const lote = valor.piezas.map(({ fila, origen, ...contenido }) => ({
      indiceFila: fila - 1,
      mes,
      contenido,
      origen,
    }));
    // RN-50, RN-51 y RN-54: si no cumple, no se guarda. El tipo de cada pieza
    // es el de su fila.
    const problemas = [
      ...validarLote(lote, pedidas, datosMarca.map((d) => d.clave)),
      ...problemasTipo(
        lote.map((p) => ({ indiceFila: p.indiceFila, tipo: p.contenido.formato.tipo })),
        new Map(filas.map((f) => [f.indice, f.tipo])),
      ),
    ];
    if (problemas.length > 0) throw errorDeValidacion(`El lote del mes ${mes}`, problemas);
    // RN-43: el plan pudo cambiar mientras se redactaba.
    const [entregables, tramosActuales] = await Promise.all([listarEntregables(proyectoId), listarTramos(proyectoId)]);
    if (!puedeRedactar(estadosDe(entregables, tramosActuales))) {
      throw new Error("El calendario o la muestra cambiaron mientras se redactaba: el lote no se guardó.");
    }
    await guardarPiezas(proyectoId, lote);
  });
  // Si nadie espera el resultado (el navegador se fue), se evita el rechazo suelto.
  resultado.catch((error: unknown) => registrarError("el lote no se guardó", error));

  return { flujo: r.flujo, resultado };
}

// RN-50 en streaming, con los mismos eventos que las capas.
export function transmitirMes(proyectoId: string, mes: number): ReadableStream<Uint8Array> {
  return transmitirGeneracion(() => redactarMes(proyectoId, mes));
}
