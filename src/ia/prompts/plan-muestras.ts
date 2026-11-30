import "server-only";
import type { Ficha } from "../esquemas/plan-ficha";
import type { Personas } from "../esquemas/plan-personas";
import type { MensajeIa, SistemaIa } from "../puerta";
import {
  datosMarcaComoTexto,
  fichaComoTexto,
  filaComoTexto,
  pedido,
  personasComoTexto,
  reglasComunes,
  reglasRedaccion,
  type DatoMarca,
  type FilaPedido,
  type Regeneracion,
} from "./plan-comun";

// Prompt de la tarea plan.muestras (RN-49). Entradas: la ficha y las personas
// aprobadas, los datos originales de la marca con sus citas (RN-55) y una
// fila del esqueleto por cada combinación de canal y formato. La muestra fija
// el tono, el gancho, el cuerpo y el CTA que seguirá el redactor de los lotes.
// Sube `version` cada vez que cambie el texto.
export const id = "plan.muestras";
export const version = "1";

const instrucciones = `Eres un redactor publicitario senior. Escribes la muestra de contenidos de un pequeño negocio: una pieza completa por cada combinación de canal y formato de su calendario.

La muestra es el modelo que un redactor más rápido copiará para escribir todas las demás piezas del calendario. Por eso cada pieza debe ser ejemplar: el tono exacto de la marca, un gancho que detiene, un cuerpo concreto y un llamado a la acción claro. Lo que hagas aquí se repetirá decenas de veces, para bien o para mal.

Escribe una pieza por cada fila del pedido, siguiendo su tema, su objetivo y su llamado a la acción, para su buyer persona y su etapa.

${reglasRedaccion}

${reglasComunes}`;

export function armarPrompt(p: {
  ficha: Ficha;
  personas: Personas;
  datosMarca: DatoMarca[];
  filas: FilaPedido[];
  regeneracion: Regeneracion;
}): { sistema: SistemaIa; mensajes: MensajeIa[] } {
  return {
    sistema: {
      estable: instrucciones,
      variable:
        `Ficha aprobada:\n\n${fichaComoTexto(p.ficha)}\n\n` +
        `Buyer personas aprobadas:\n${personasComoTexto(p.personas)}\n\n` +
        `Datos de la marca, con las palabras del dueño:\n${datosMarcaComoTexto(p.datosMarca)}`,
    },
    mensajes: [
      {
        rol: "user",
        texto: pedido(
          `Escribe la muestra: una pieza por cada una de estas filas.\n\n${p.filas.map(filaComoTexto).join("\n\n")}`,
          p.regeneracion,
        ),
      },
    ],
  };
}
