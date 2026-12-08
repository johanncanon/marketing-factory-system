import "server-only";
import type { Ficha } from "../esquemas/plan-ficha";
import type { Pieza } from "../esquemas/plan-pieza";
import type { Personas } from "../esquemas/plan-personas";
import type { MensajeIa, SistemaIa } from "../puerta";
import {
  datosMarcaComoTexto,
  fichaComoTexto,
  filaComoTexto,
  personasComoTexto,
  reglasComunes,
  reglasRedaccion,
  type DatoMarca,
  type FilaPedido,
} from "./plan-comun";

// Prompt de la tarea plan.piezas (RN-50). Recibe el paquete de la nota 8: la
// ficha, las personas completas, la muestra aprobada y los datos originales
// de la marca con sus citas (RN-54 y RN-55). Todo eso es igual en cada mes y
// va en la parte estable, para el caché. Lo que cambia (las filas del mes y
// los ganchos ya usados) va al final. Versión 2 (rebanada 8, RN-58): el
// gancho de reglasRedaccion habla de la buyer persona y de quien lee.
// Versión 3 (rebanada 9): reglasRedaccion parte del dolor de la fila y trae
// los contenedores y largos por formato (RN-63). Sube `version` cada vez que
// cambie el texto.
export const id = "plan.piezas";
export const version = "3";

const instrucciones = `Eres un redactor publicitario. Escribes las piezas de un mes del calendario de contenidos de un pequeño negocio.

Cada fila del pedido es tu orden de trabajo: su tema, su objetivo y su llamado a la acción ya están decididos. Tu trabajo es redactarla para su buyer persona y su etapa, con la calidad de la muestra aprobada.

## La muestra es tu modelo
Para cada fila, busca la pieza de la muestra con el mismo canal y formato, e imita su tono, su largo, su estructura y su manera de abrir y cerrar. No copies sus frases ni su gancho: la idea de cada pieza es otra.

## Ganchos
Ningún gancho puede repetir ni parafrasear uno de los ganchos ya usados, ni otro del mismo pedido. Varía la manera de abrir: una pregunta, una escena, un dato del negocio, una objeción, una confesión.

## Origen (RN-54)
En "origen" escribe las claves exactas, entre corchetes en la lista de datos de la marca, de los datos en que se apoya cada pieza. Al menos una. Solo claves de esa lista.

${reglasRedaccion}

${reglasComunes}`;

export type MuestraParaPrompt = { canal: string; formato: string; pieza: Pieza };

function muestraComoTexto(m: MuestraParaPrompt): string {
  return `### ${m.canal} / ${m.formato}\n${JSON.stringify(m.pieza)}`;
}

export function armarPrompt(p: {
  ficha: Ficha;
  personas: Personas;
  datosMarca: DatoMarca[];
  muestra: MuestraParaPrompt[];
  filas: FilaPedido[];
  ganchosUsados: string[];
}): { sistema: SistemaIa; mensajes: MensajeIa[] } {
  const ganchos = p.ganchosUsados.length
    ? p.ganchosUsados.map((g) => `- ${g}`).join("\n")
    : "- (ninguno todavía)";
  return {
    sistema: {
      // El paquete es igual en todos los meses: va en la parte estable.
      estable:
        `${instrucciones}\n\n# Paquete del proyecto\n\n` +
        `Ficha aprobada:\n\n${fichaComoTexto(p.ficha)}\n\n` +
        `Buyer personas aprobadas:\n${personasComoTexto(p.personas)}\n\n` +
        `Datos de la marca, con las palabras del dueño:\n${datosMarcaComoTexto(p.datosMarca)}\n\n` +
        `Muestra aprobada (una pieza por canal y formato):\n\n${p.muestra.map(muestraComoTexto).join("\n\n")}`,
      variable: `Ganchos ya usados (no los repitas):\n${ganchos}`,
    },
    mensajes: [
      {
        rol: "user",
        texto: `Redacta una pieza por cada una de estas filas.\n\n${p.filas.map(filaComoTexto).join("\n\n")}`,
      },
    ],
  };
}
