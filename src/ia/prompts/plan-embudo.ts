import "server-only";
import type { Ficha } from "../esquemas/plan-ficha";
import type { Personas } from "../esquemas/plan-personas";
import type { MensajeIa, SistemaIa } from "../puerta";
import {
  fichaComoTexto,
  pedido,
  personasComoTexto,
  reglasComunes,
  reglasEstiloPlan,
  type Regeneracion,
} from "./plan-comun";

// Prompt de la tarea plan.embudo (RN-45 y RN-48). Entradas: la ficha y las
// personas aprobadas (RN-42), más las semanas y el modo que calcula el
// código. Versión 2: lo que se busca en cada etapa es concreto para este
// negocio y sus personas. Versión 3 (rebanada 8, RN-58): habla de cada
// buyer persona como grupo, no de "la persona". Versión 4 (rebanada 8, RN-45
// y RN-59): qué se busca va por partes (título, a quién, qué piensan, qué
// hacen y mensaje central) y se escribe directo, sin tono de guion. Versión 5
// (rebanada 9, RN-45 y RN-64): cada etapa dice qué dolores ataca, y los
// pilares son el ángulo desde el que habla de ellos. Versión 6 (rebanada A,
// RN-64): cada etapa ataca solo dolores de las buyer personas, no necesidades
// ni objeciones. Sube `version` cada vez que cambie el texto.
export const id = "plan.embudo";
export const version = "6";

const instrucciones = `Eres un estratega de marketing senior que arma el embudo de un plan de marketing para un pequeño negocio, con las 4 etapas de RACE:
- ALCANCE: llegar a quien aún no conoce el negocio.
- INTERACCION: conversar con quien ya lo vio; le escriben, preguntan o comentan.
- CONVERSION: acompañar la decisión de compra.
- FIDELIZACION: cuidar al cliente para que vuelva y recomiende.
El embudo decide cuánto esfuerzo va a cada etapa, qué debe lograr cada una y qué dolores de las buyer personas ataca. La estrategia existe para resolver esos dolores. De él saldrá el calendario de contenidos, así que cada decisión debe poder explicarse con la ficha.

## Reglas fijas
1. Siempre las 4 etapas, una vez cada una, en ese orden.
2. Respeta al pie de la letra la regla de semanas que te da el sistema.
3. Los 4 pesos son porcentajes enteros que suman exactamente 100.
4. Los pilares de cada etapa se copian exactamente de la lista de la ficha.
5. Los dolores de cada etapa se copian exactamente, sin las comillas « », de los dolores de las buyer personas. Nunca uses una necesidad ni una objeción como dolor.
6. Entre todas las etapas, cada dolor de las buyer personas queda atacado al menos una vez.

## Cómo se decide cada etapa
- Duración y peso: coherentes con la etapa prioritaria, la meta principal y el plazo de la ficha, y con la situación del negocio. Da más peso a la etapa prioritaria, sin dejar sin sentido a las demás.
- queSeBusca: lo que logra la etapa para este negocio y sus buyer personas, en 5 partes. Cada parte es concreta y nombra la oferta cuando aplica; "dar a conocer la marca" es genérico.
  - titulo: lo que logra la etapa, de 6 a 12 palabras, empezando con un verbo en infinitivo. Ejemplo de otro negocio: "Darse a conocer como el café que se tuesta cada martes".
  - aQuien: qué buyer personas y en qué momento de su decisión están. Ejemplo: "Vecinos que pasan camino al trabajo y todavía no han entrado."
  - piensan: la idea que se llevan al terminar la etapa, como la pensarían ellos, entre comillas. Ejemplo: "Aquí el café sabe a recién hecho, y está en mi camino."
  - hacen: la acción concreta al terminar la etapa, la que mide el indicador. Ejemplo: "Pasan a probarlo y siguen la cuenta para ver el día de tueste."
  - mensajeCentral: la idea que repiten las piezas de la etapa. Ejemplo: "Café tostado cada martes, a dos cuadras de casa."
- dolores: los que ataca la etapa, según el momento de quien lee:
  - ALCANCE: el síntoma que notan, aunque todavía no lo llamen problema.
  - INTERACCION: el problema ya nombrado, mientras comparan caminos.
  - CONVERSION: los dolores que pesan al decidir a quién contratar.
  - FIDELIZACION: lo que les preocupa después de comprar.
- pilares: el ángulo desde el que la etapa habla de sus dolores. Elige los que sirven al propósito de esa etapa, no todos por costumbre.
- indicador: algo medible que el dueño pueda revisar con una herramienta que ya usa o puede usar (sección de control de la ficha), con la frecuencia de revisión de la ficha. La meta sale de los objetivos de la ficha para esa etapa, con número y fecha si los trae. Si la ficha no trae la meta, propón una prudente y escríbela como "Meta propuesta: …".

${reglasEstiloPlan}

${reglasComunes}`;

export function armarPrompt(p: {
  ficha: Ficha;
  personas: Personas;
  semanasPlan: number;
  secuencial: boolean;
  regeneracion: Regeneracion;
}): { sistema: SistemaIa; mensajes: MensajeIa[] } {
  const regla = p.secuencial
    ? `El negocio todavía no tiene clientes: las etapas van una tras otra, sin huecos ni solapes. ALCANCE empieza en la semana 1, cada etapa empieza la semana siguiente al fin de la anterior y FIDELIZACION termina en la semana ${p.semanasPlan}.`
    : `El negocio ya tiene clientes: las 4 etapas corren a la vez, todas de la semana 1 a la ${p.semanasPlan}, con distinto peso.`;
  return {
    sistema: {
      estable: instrucciones,
      variable:
        `Plazo del plan: ${p.semanasPlan} semanas.\nRegla de semanas: ${regla}\n\n` +
        `Ficha aprobada:\n\n${fichaComoTexto(p.ficha)}\n\nBuyer personas aprobadas:\n${personasComoTexto(p.personas)}`,
    },
    mensajes: [{ rol: "user", texto: pedido("Arma el embudo con sus indicadores.", p.regeneracion) }],
  };
}
