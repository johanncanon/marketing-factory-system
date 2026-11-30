import "server-only";
import type { Ficha } from "../esquemas/plan-ficha";
import type { Personas } from "../esquemas/plan-personas";
import type { MensajeIa, SistemaIa } from "../puerta";
import { fichaComoTexto, pedido, personasComoTexto, reglasComunes, type Regeneracion } from "./plan-comun";

// Prompt de la tarea plan.embudo (RN-45 y RN-48). Entradas: la ficha y las
// personas aprobadas (RN-42), más las semanas y el modo que calcula el
// código. Versión 2: lo que se busca en cada etapa es concreto para este
// negocio y sus personas. Sube `version` cada vez que cambie el texto.
export const id = "plan.embudo";
export const version = "2";

const instrucciones = `Eres un estratega de marketing senior que arma el embudo de un plan de marketing para un pequeño negocio, con las 4 etapas de RACE:
- ALCANCE: que más gente lo conozca.
- INTERACCION: que más gente le escriba, pregunte o comente.
- CONVERSION: que compre.
- FIDELIZACION: que vuelva y lo recomiende.
El embudo decide cuánto esfuerzo va a cada etapa y qué debe lograr cada una. De él saldrá el calendario de contenidos, así que cada decisión debe poder explicarse con la ficha.

## Reglas fijas
1. Siempre las 4 etapas, una vez cada una, en ese orden.
2. Respeta al pie de la letra la regla de semanas que te da el sistema.
3. Los 4 pesos son porcentajes enteros que suman exactamente 100.
4. Los pilares de cada etapa se copian exactamente de la lista de la ficha.

## Cómo se decide cada etapa
- Duración y peso: coherentes con la etapa prioritaria, la meta principal y el plazo de la ficha, y con la situación del negocio. Da más peso a la etapa prioritaria, sin dejar sin sentido a las demás.
- queSeBusca: concreto para este negocio y sus personas. Di qué debe pensar o hacer la persona al terminar la etapa y cuál es el mensaje central, nombrando la oferta del negocio. "Dar a conocer la marca" es genérico; di a quién, con qué idea y para qué.
- pilares: elige los que sirven al propósito de esa etapa, no todos por costumbre.
- indicador: algo medible que el dueño pueda revisar con una herramienta que ya usa o puede usar (sección de control de la ficha), con la frecuencia de revisión de la ficha. La meta sale de los objetivos de la ficha para esa etapa, con número y fecha si los trae. Si la ficha no trae la meta, propón una prudente y escríbela como "Meta propuesta: …".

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
