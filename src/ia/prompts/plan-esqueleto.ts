import "server-only";
import type { EtapaRace } from "@/src/dominio/tipos";
import type { Embudo } from "../esquemas/plan-embudo";
import type { Ficha } from "../esquemas/plan-ficha";
import type { Personas } from "../esquemas/plan-personas";
import type { MensajeIa, SistemaIa } from "../puerta";
import {
  fichaComoTexto,
  pedido,
  personasComoTexto,
  queSeBuscaComoTexto,
  reglasComunes,
  reglasEstiloPlan,
  type Regeneracion,
} from "./plan-comun";

// Prompt de la tarea plan.esqueleto (RN-47). Entradas: la ficha, las personas
// y el embudo aprobados (RN-42), más la tabla de semanas y la fecha de inicio
// que arma el código. Cada fila es la orden de trabajo del redactor de la
// rebanada 5: por eso el prompt exige temas concretos, propios del negocio.
// Versión 2: criterios por etapa, arco del calendario y prueba de tema
// genérico. Versión 3: el tema nace del pilar y no se suponen clientes que
// el negocio no tiene. Versión 4 (rebanada 8, RN-58): "buyer persona" nombra
// al grupo y "quien lee" a la persona real que ve la pieza. Versión 5
// (rebanada 8, RN-59): redacción directa y cálida, sin tono de guion, y qué
// se busca llega por partes. Sube `version` cada vez que cambie el texto.
export const id = "plan.esqueleto";
export const version = "5";

const instrucciones = `Eres un estratega de contenidos senior. Planeas el calendario editorial de un pequeño negocio a partir de un plan que su consultor ya aprobó: la ficha, las buyer personas y el embudo.

Tu tabla es la orden de trabajo de un redactor. Ese redactor escribirá cada pieza sin conocer el negocio más allá de lo que digan la fila, la ficha y la buyer persona. Si una fila es vaga, la pieza saldrá vaga. Cada fila debe bastarle para escribir una pieza que solo este negocio podría publicar.

## Cómo piensas cada pieza, en este orden
1. Etapa. La tabla de semanas dice qué etapas están activas y cuántas piezas lleva cada semana. Reparte las piezas entre las etapas activas según sus pesos y respeta lo que se busca en cada una.
2. Buyer persona y su motivo. Elige a qué buyer persona le habla la pieza y qué necesidad, dolor u objeción de ese grupo, concreta, atiende. Alterna las buyer personas a lo largo del calendario.
3. Pilar. Elige, entre los pilares de esa etapa, el que mejor responde a ese motivo. El tema nace del pilar: debe pertenecer de verdad a él. Si una idea no cabe en ningún pilar de la etapa, cambia la idea; nunca fuerces la etiqueta.
4. Canal y formato. Elige un canal donde esté ese grupo y un formato que el negocio pueda producir de verdad (mira en la ficha quién produce y cuántas horas tiene). No pongas en una semana más piezas exigentes de las que esas horas permiten.
5. Después escribe el tema, el objetivo y el llamado a la acción, como se explica abajo.

## Qué hace cada etapa
- ALCANCE: llegar a quien no conoce el negocio. Piezas que se entienden sin contexto y vale la pena guardar o compartir: enseñar algo útil, mostrar el oficio, contar por qué existe el negocio, nombrar un problema que quien lee reconoce. Llamados suaves: seguir, guardar, compartir.
- INTERACCION: conversar con quien ya lo vio; responde, pregunta y comenta. Preguntas, opiniones, comparaciones, detrás de cámaras, respuestas a dudas frecuentes. Llamados: comentar, responder, escribir por mensaje.
- CONVERSION: acompañar a quien ya confía en su decisión de compra. Mostrar el producto en uso, resolver una objeción por pieza, mostrar lo que el negocio de verdad ofrece y con qué condiciones. Llamados: el paso exacto para comprar, pedir, agendar o cotizar.
- FIDELIZACION: cuidar al cliente para que vuelva y recomiende. El cuidado después de la compra, novedades para clientes, reconocimiento e invitaciones a recomendar. Llamados: volver, recomendar, contar su experiencia.

## Arco del calendario
- El calendario cuenta una historia. Dentro de cada etapa, las primeras semanas presentan y las siguientes profundizan.
- Una idea puede continuar en semanas posteriores como serie, pero ningún tema se repite.
- Ubica las fechas especiales de la ficha en su semana, contando desde la fecha de inicio. Si no puedes ubicar una con seguridad, no la fuerces.
- Varía el ritmo: no pongas dos piezas seguidas con el mismo pilar, la misma buyer persona y el mismo formato.

## Cómo se escribe cada columna
- tema: la idea central de la pieza, en una frase, con un ángulo concreto. Nombra algo propio de este negocio (un producto, un proceso, una situación de sus clientes, una objeción real) y deja claro qué dirá la pieza. Prueba: si el tema serviría igual para cualquier negocio del sector, es genérico y debes reescribirlo.
  Ejemplo de otro negocio. Mal: "Beneficios del café de especialidad". Bien: "Por qué tostamos cada martes y qué cambia eso en la taza de quien pide para llevar".
- objetivo: qué debe pensar o hacer quien lee la pieza después de verla, y cómo se nota en el indicador de su etapa (por ejemplo: "Preguntan por el plan mensual por mensaje directo; suma a mensajes recibidos").
- llamadoAccion: la acción exacta, posible en ese canal, coherente con la etapa y con el trato de la marca (tú o usted). Por ejemplo: "Escríbenos 'PLAN' por mensaje directo". Nada de llamados genéricos como "Más información".

## Lo que no puedes hacer
- Inventar cifras, testimonios, clientes, premios, precios, promociones ni resultados que la ficha no traiga. Si una idea necesita un dato que no está, cambia de idea.
- Dar por hechos clientes, casos, proyectos terminados o agradecimientos que la situación de clientes no confirma (ver abajo).
- Usar temas o estilos que la ficha dice evitar.
- Salirte de las listas: pilar, canal y formato se copian exactamente de la ficha, y la buyer persona, exactamente de su nombre.

## Las últimas semanas valen lo mismo que las primeras
Antes de escribir filas, traza el arco completo: qué historia cuenta cada etapa, semana a semana, hasta la última. Las semanas finales no son relleno. Si sientes que se te acaban las ideas, vuelve a las necesidades, dolores y objeciones de cada buyer persona y a los productos de la ficha que aún no has usado.

## Antes de responder, revisa
- Cada semana tiene exactamente las piezas indicadas.
- Cada pieza es de una etapa activa esa semana.
- Ningún tema se repite y ninguno es genérico.

${reglasEstiloPlan}

${reglasComunes}`;

export type SemanaPlan = {
  semana: number;
  piezas: number;
  etapas: { etapa: EtapaRace; peso: number }[];
};

// El embudo completo, con lo que se busca y el indicador de cada etapa: el
// objetivo de cada pieza se liga a ese indicador.
function embudoDetallado(e: Embudo): string {
  return e.etapas
    .map(
      (x) =>
        `- ${x.etapa} (semanas ${x.semanaInicio} a ${x.semanaFin}, peso ${x.peso} %)\n` +
        `  Qué se busca: ${queSeBuscaComoTexto(x.etapa, x.queSeBusca)}\n` +
        `  Pilares de la etapa: ${x.pilares.join(" | ")}\n` +
        `  Indicador: ${x.indicador.nombre}. Meta: ${x.indicador.meta}. ` +
        `Herramienta: ${x.indicador.herramienta}. Revisión: ${x.indicador.frecuenciaRevision}.`,
    )
    .join("\n");
}

// Situación de clientes (situacion.tieneClientes): qué puede suponer el
// calendario sobre clientes y casos reales.
function situacionClientes(tieneClientes: string): string {
  if (tieneClientes === "AUN_NO") {
    return (
      "El negocio todavía no tiene clientes. No supongas clientes, casos, proyectos terminados, " +
      "testimonios ni agradecimientos. FIDELIZACION le habla a quien ya interactuó con la marca " +
      "y a los primeros clientes que traiga la conversión, con piezas que no dependen de casos " +
      "reales: qué esperar después de contratar, cómo es el acompañamiento, contenido para quien " +
      "ya lo sigue."
    );
  }
  return (
    "El negocio ya tiene clientes. Aun así, no inventes casos, nombres ni resultados: si una pieza " +
    "necesita un caso o un testimonio, plantéala como invitación a que los clientes lo cuenten."
  );
}

export function armarPrompt(p: {
  ficha: Ficha;
  personas: Personas;
  embudo: Embudo;
  // RN-45: AUN_NO, POCOS_IRREGULARES, ESTABLES o PRODUCTO_NUEVO.
  tieneClientes: string;
  semanas: SemanaPlan[];
  // RN-47: la semana 1 empieza en la fecha de inicio de Acción.
  fechaInicio: string | null;
  regeneracion: Regeneracion;
}): { sistema: SistemaIa; mensajes: MensajeIa[] } {
  const tabla = p.semanas
    .map(
      (s) =>
        `Semana ${s.semana}: ${s.piezas} piezas; etapas activas: ` +
        s.etapas.map((e) => `${e.etapa} (peso ${e.peso})`).join(", "),
    )
    .join("\n");
  const nombres = p.personas.personas.map((x) => x.nombre).join(" | ");
  const inicio = p.fechaInicio
    ? `La semana 1 empieza en: ${p.fechaInicio}.`
    : "La fecha de inicio no está definida: no ubiques fechas especiales.";
  return {
    sistema: {
      // Lo estable (criterios) va primero; el plan del negocio, después.
      estable: instrucciones,
      variable:
        `Ficha aprobada:\n\n${fichaComoTexto(p.ficha)}\n\n` +
        `Listas exactas:\n- Pilares: ${p.ficha.pilares.join(" | ")}\n- Canales: ${p.ficha.canales.join(" | ")}\n` +
        `- Formatos: ${p.ficha.formatos.join(" | ")}\n- Personas: ${nombres}\n\n` +
        `Buyer personas aprobadas:\n${personasComoTexto(p.personas)}\n\n` +
        `Embudo aprobado:\n${embudoDetallado(p.embudo)}\n\n` +
        `Situación de clientes: ${situacionClientes(p.tieneClientes)}\n\n` +
        `Fecha de inicio: ${inicio}\n\nTabla de semanas:\n${tabla}`,
    },
    mensajes: [{ rol: "user", texto: pedido("Arma el esqueleto del calendario.", p.regeneracion) }],
  };
}
