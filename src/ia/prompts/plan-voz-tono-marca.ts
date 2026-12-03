import "server-only";
import type { Ficha } from "../esquemas/plan-ficha";
import type { Personas } from "../esquemas/plan-personas";
import type { MensajeIa, SistemaIa } from "../puerta";
import {
  datosMarcaComoTexto,
  fichaComoTexto,
  pedido,
  personasComoTexto,
  reglasComunes,
  type DatoMarca,
  type Regeneracion,
} from "./plan-comun";

// Prompt de la tarea plan.vozTonoMarca (RN-49 y RN-55): la primera de las dos
// llamadas de la muestra. Escribe la voz y tono de marca del proyecto con la
// ficha, las buyer personas y los datos de la marca con sus citas. Después,
// plan.muestras escribe las piezas que la ejemplifican. Sube `version` cada
// vez que cambie el texto.
export const id = "plan.vozTonoMarca";
export const version = "1";

const instrucciones = `Eres un estratega de marca senior. Escribes la voz y tono de marca de un pequeño negocio: el documento que dice cómo habla la marca. Con él, un redactor escribirá todas las piezas de su calendario.

La voz es la personalidad fija de la marca. El tono es cómo se modula esa voz según la buyer persona, la etapa y el tema. El trato (tú o usted) es parte del tono.

Todo sale de la ficha y de los datos de la marca con las palabras del dueño. Nada inventado: dos negocios de sectores distintos deben sonar distinto solo por sus datos. En cada campo, origen lleva las claves exactas de los datos de la marca en que te apoyas (por ejemplo, estrategia.tonoMarca) o "ficha" si sale de la ficha. Si un campo no tiene datos que lo respalden, su texto es exactamente "sin dato" y su origen va vacío; no lo completes con suposiciones.

## Cómo se escribe cada campo
- personalidad: de 3 a 4 pares "es / no es". El "no es" nombra el exceso que la marca evita (por ejemplo: experta, no académica).
- ejesTono: la posición de 1 a 5 en cada eje (formal-casual, serio-divertido, respetuoso-irreverente, sobrio-entusiasta) y por qué, con las palabras del dueño.
- personaGramatical: YO si el negocio es una persona que da la cara; NOSOTROS si es un equipo o una empresa.
- ritmo: el largo de las frases y de los párrafos.
- tecnicismos: cómo se explica un término del oficio de este negocio a su público.
- metaforas: de qué mundo salen las comparaciones, coherente con el oficio y con el público.
- posturas: lo que la marca defiende frente a su mercado (por ejemplo: criterio, no moda). Solo las que respaldan los datos.
- premium: qué significa calidad para esta marca y para su público, en concreto.
- ajustePorPersona: un ajuste por cada buyer persona, con su nombre exacto: cómo cambia la temperatura, el nivel técnico y qué le da confianza a ese grupo.
- prohibido: frases de relleno de marketing ("soluciones a la medida", "llevamos tu negocio al siguiente nivel") y frases donde la marca habla de sí misma ("se lo explico sencillo", "somos expertos en"). Incluye lo que el dueño dijo que hay que evitar. Escribe cada frase tal como aparecería en un texto.

${reglasComunes}`;

export function armarPrompt(p: {
  ficha: Ficha;
  personas: Personas;
  datosMarca: DatoMarca[];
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
    mensajes: [{ rol: "user", texto: pedido("Escribe la voz y tono de marca.", p.regeneracion) }],
  };
}
