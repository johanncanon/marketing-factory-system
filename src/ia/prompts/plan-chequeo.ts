import "server-only";
import type { Ficha } from "../esquemas/plan-ficha";
import type { Persona } from "../esquemas/plan-personas";
import type { Pieza } from "../esquemas/plan-pieza";
import type { MensajeIa, SistemaIa } from "../puerta";
import {
  datosMarcaComoTexto,
  fichaComoTexto,
  filaComoTexto,
  personasComoTexto,
  type DatoMarca,
  type FilaPedido,
} from "./plan-comun";

// Prompt de la tarea plan.chequeo (RN-52): el chequeo semántico de una
// pieza. La estructura ya la revisó el código. Como respaldo recibe la ficha
// y los datos de la marca con sus citas, lo mismo que recibió el redactor.
// Eso va en la parte estable (es igual para todas las piezas del proyecto);
// la pieza y su contexto, al final. Versión 2: lo revisa Sonnet y el texto
// ya no inclina a aprobar. Versión 3 (rebanada 8, RN-58): la buyer persona es
// un grupo, no "cualquier persona". Sube `version` cada vez que cambie el
// texto.
export const id = "plan.chequeo";
export const version = "3";

const instrucciones = `Eres el editor de contenidos de un pequeño negocio. Revisas una pieza ya redactada antes de que se publique. No la reescribes: solo dices si cumple.

Revisa tres cosas:
1. hablaASuPersona: ¿le habla a su buyer persona? Debe tocar una necesidad, un dolor o una objeción de ese grupo, en un tono que le llegue. Si sirve igual para cualquier buyer persona o para cualquier negocio, no cumple.
2. correspondeASuEtapa: ¿hace lo que se busca en su etapa? Por ejemplo, una pieza de ALCANCE que presiona para comprar no cumple, y una de CONVERSION que no da un paso concreto para comprar tampoco.
3. afirmacionesSinRespaldo: copia cada afirmación concreta de la pieza (cifras, precios, promociones, testimonios, clientes, resultados, premios, características del producto) que ni la ficha ni los datos de la marca respaldan. Las opiniones, las preguntas y las invitaciones no cuentan. Toda afirmación concreta que no aparezca en la ficha ni en los datos de la marca va en la lista, aunque suene plausible.

Sé riguroso con estas tres preguntas: una pieza que falla en cualquiera de ellas no se publica. No castigues el estilo ni lo que es cuestión de gusto. En el comentario, di en una o dos frases qué hay que corregir; déjalo vacío si la pieza está bien.

Escribe en español neutro.`;

export function armarPrompt(p: {
  ficha: Ficha;
  datosMarca: DatoMarca[];
  fila: FilaPedido;
  persona: Persona;
  queSeBusca: string;
  pieza: Pieza;
}): { sistema: SistemaIa; mensajes: MensajeIa[] } {
  return {
    sistema: {
      estable:
        `${instrucciones}\n\n# Respaldo del negocio\n\nFicha aprobada:\n\n${fichaComoTexto(p.ficha)}\n\n` +
        `Datos de la marca, con las palabras del dueño:\n${datosMarcaComoTexto(p.datosMarca)}`,
      variable:
        `Fila del calendario:\n${filaComoTexto(p.fila)}\n\n` +
        `Qué se busca en la etapa ${p.fila.etapa}: ${p.queSeBusca}\n\n` +
        `Buyer persona de la pieza:\n${personasComoTexto({ personas: [p.persona] })}`,
    },
    mensajes: [{ rol: "user", texto: `Revisa esta pieza (JSON):\n${JSON.stringify(p.pieza)}` }],
  };
}
