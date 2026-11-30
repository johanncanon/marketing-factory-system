import "server-only";
import { listarDatosProyecto } from "@/src/bd/datos-estructurados";
import { listarEntregables } from "@/src/bd/entregables";
import { guardarPiezas, listarPiezas } from "@/src/bd/piezas";
import { filasPorRedactar, puedeRedactar, validarLote } from "@/src/dominio/piezas";
import { esquemaEsqueleto } from "@/src/ia/esquemas/plan-esqueleto";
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
  registrarError,
  transmitirGeneracion,
  vigentesDe,
  type Generacion,
} from "./plan";

// Redacción de piezas por mes (rebanada 5, RN-50, RN-54 y RN-55). Sigue el
// mismo patrón que las capas: streaming, y al terminar se valida y se guarda
// aunque el navegador se haya cerrado.

// RN-50: redacta las filas del mes que no tienen pieza (o la tienen
// desactualizada), con los ganchos ya usados. Si la respuesta llega
// truncada, con rechazo o inválida, no se guarda nada.
export async function redactarMes(proyectoId: string, mes: number): Promise<Generacion> {
  const [guardados, datos, piezas] = await Promise.all([
    listarEntregables(proyectoId),
    listarDatosProyecto(proyectoId),
    listarPiezas(proyectoId),
  ]);
  if (!puedeRedactar(estadosDe(guardados))) {
    throw new Error("Primero hay que aprobar el esqueleto y la muestra.");
  }
  const esqueleto = aprobada("ESQUELETO", guardados, esquemaEsqueleto);
  const muestra = aprobada("MUESTRA", guardados, esquemaMuestra);
  const pedidas = filasPorRedactar(esqueleto.filas, mes, piezas);
  if (pedidas.length === 0) throw new Error(`El mes ${mes} no tiene piezas por redactar.`);

  // RN-54 y RN-55: los datos de la marca son el origen posible de cada pieza.
  const datosMarca = datosMarcaDe(vigentesDe(datos));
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

  const r = await transmitirEstructurado({
    tarea: "plan.piezas",
    proyectoId,
    versionPrompt: `${promptPiezas.id}@${promptPiezas.version}`,
    esquema: esquemaLote,
    // El paquete se repite en cada mes: vale la pena el caché.
    marcarCache: true,
    ...promptPiezas.armarPrompt({
      ficha: aprobada("FICHA", guardados, esquemaFicha),
      personas: aprobada("PERSONAS", guardados, esquemaPersonas),
      datosMarca,
      muestra: muestra.piezas.map(({ fila, ...pieza }) => {
        const f = esqueleto.filas[fila - 1];
        return { canal: f?.canal ?? "", formato: f?.formato ?? "", pieza };
      }),
      filas: pedidas.map((i) => filaPedidoDe(esqueleto.filas[i], i)),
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
    // RN-50 y RN-54: si no cumple, no se guarda.
    const problemas = validarLote(lote, pedidas, datosMarca.map((d) => d.clave));
    if (problemas.length > 0) throw errorDeValidacion(`El lote del mes ${mes}`, problemas);
    // RN-43: el plan pudo cambiar mientras se redactaba.
    if (!puedeRedactar(estadosDe(await listarEntregables(proyectoId)))) {
      throw new Error("El esqueleto o la muestra cambiaron mientras se redactaba: el lote no se guardó.");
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
