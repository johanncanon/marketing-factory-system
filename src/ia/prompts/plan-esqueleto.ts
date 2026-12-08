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
// se busca llega por partes. Versión 6 (rebanada 9, RN-47 y RN-65): cada fila
// guarda el dolor que ataca y su escena, el momento de quien lee cambia por
// etapa, todos los dolores se cubren sin pasar del tope y el indicador ya no
// va en el objetivo. Versión 7 (RN-65): los dolores de cada etapa son la
// preferencia, no un límite; si la etapa necesita más variedad, la fila usa
// otro motivo de su buyer persona. Versión 8 (rebanada 9c, RN-66): el prompt
// arma un tramo, las piezas de una sola etapa; el código ya repartió las
// ranuras, así que no hay reparto entre etapas ni arco del plan completo, y
// recibe los temas ya usados en otros tramos. Sube `version` cada vez que
// cambie el texto.
export const id = "plan.esqueleto";
export const version = "8";

const instrucciones = `Eres un estratega de contenidos senior. Planeas un tramo del calendario editorial de un pequeño negocio: las piezas de una sola etapa del embudo, a partir de un plan que su consultor ya aprobó (la ficha, las buyer personas y el embudo).

Tu tabla es la orden de trabajo de un redactor. Ese redactor escribirá cada pieza sin conocer el negocio más allá de lo que digan la fila, la ficha y la buyer persona. Si una fila es vaga, la pieza saldrá vaga. Cada fila debe bastarle para escribir una pieza que solo este negocio podría publicar.

## Cómo piensas cada pieza, en este orden
1. Buyer persona y su dolor. Elige a qué buyer persona le habla la pieza y qué necesidad, dolor u objeción de ese grupo ataca. Prefiere los dolores que ataca la etapa del tramo. Si hace falta más variedad para no pasar del tope, usa otra necesidad, dolor u objeción de la misma buyer persona que encaje con el momento de la etapa. Cópialo exactamente igual en la columna dolor y escribe la escena en que ese grupo lo vive. Alterna las buyer personas.
2. Pilar. Elige, entre los pilares de la etapa, el ángulo desde el que mejor se habla de ese dolor. El tema nace del pilar: debe pertenecer de verdad a él. Si una idea no cabe en ningún pilar de la etapa, cambia la idea; nunca fuerces la etiqueta.
3. Canal y formato. Elige un canal donde esté ese grupo y un formato que el negocio pueda producir de verdad (mira en la ficha quién produce y cuántas horas tiene).
4. Después escribe el tema, el objetivo y el llamado a la acción, como se explica abajo.

## El momento de quien lee en cada etapa
- ALCANCE: quien lee nota el síntoma, aunque todavía no lo llama problema. La pieza abre con el síntoma, tal como lo vive, y le da algo útil; el negocio casi no aparece. Se entiende sin contexto y vale la pena guardarla o compartirla. Llamados suaves: seguir, guardar, compartir.
- INTERACCION: quien lee ya nombra el problema y compara caminos. La pieza contrasta opciones (hacerlo solo, esperar, otras alternativas), responde dudas frecuentes y pregunta por su caso. Llamados: comentar, responder, escribir por mensaje.
- CONVERSION: quien lee evalúa a quién contratar. La pieza muestra el método y las condiciones del negocio y resuelve una sola objeción. Sin testimonios ni casos si la situación de clientes no los confirma. Llamados: el paso exacto para comprar, pedir, agendar o cotizar.
- FIDELIZACION: quien lee ya es cliente. La pieza cuida lo que le preocupa después de comprar, trae novedades para clientes e invita a recomendar. Llamados: volver, recomendar, contar su experiencia.

## Cobertura de dolores
- Cada dolor que debe cubrir el tramo aparece en al menos una fila.
- Ningún dolor se repite en más filas que el tope que te da el sistema.

## Arco del tramo
- Las primeras semanas del tramo presentan y las siguientes profundizan. Las últimas valen lo mismo que las primeras.
- Una idea puede continuar en semanas posteriores como serie, pero ningún tema se repite, ni con los temas que ya usan otros tramos.
- Ubica las fechas especiales de la ficha que caigan en las semanas del tramo, contando desde la fecha de inicio. Si no puedes ubicar una con seguridad, no la fuerces.
- Varía el ritmo: no pongas dos piezas seguidas con el mismo pilar, la misma buyer persona y el mismo formato.

## Cómo se escribe cada columna
- semana y etapa: las de la tabla del tramo, tal cual.
- dolor: copia exacta de una necesidad, un dolor o una objeción de la buyer persona de la fila, sin las comillas « ».
- escena: la situación concreta en que la buyer persona vive ese dolor, en una frase: cuándo, dónde y qué está haciendo. Ejemplo de otro negocio: "Un lunes a las 8, con la fila larga y el bus por pasar."
- tema: la idea central de la pieza, en una frase, con un ángulo concreto. Nombra algo propio de este negocio (un producto, un proceso, una situación de sus clientes, una objeción real) y deja claro qué dirá la pieza. Prueba: si el tema serviría igual para cualquier negocio del sector, es genérico y debes reescribirlo.
  Ejemplo de otro negocio. Mal: "Beneficios del café de especialidad". Bien: "Por qué tostamos cada martes y qué cambia eso en la taza de quien pide para llevar".
- objetivo: qué debe pensar o hacer quien lee la pieza después de verla, en una frase. Por ejemplo: "Preguntan por el plan mensual por mensaje directo." No nombres el indicador: lo agrega el sistema.
- llamadoAccion: la acción exacta, posible en ese canal, coherente con la etapa y con el trato de la marca (tú o usted). Por ejemplo: "Escríbenos 'PLAN' por mensaje directo". Nada de llamados genéricos como "Más información".

## Lo que no puedes hacer
- Inventar cifras, testimonios, clientes, premios, precios, promociones ni resultados que la ficha no traiga. Si una idea necesita un dato que no está, cambia de idea.
- Dar por hechos clientes, casos, proyectos terminados o agradecimientos que la situación de clientes no confirma (ver abajo).
- Usar temas o estilos que la ficha dice evitar.
- Salirte de las listas: pilar, canal y formato se copian exactamente de la ficha, y la buyer persona, exactamente de su nombre.

## Antes de responder, revisa
- Cada semana del tramo tiene exactamente las piezas indicadas, todas de la etapa del tramo.
- Cada dolor es de la buyer persona de la fila; los del tramo están todos y ninguno pasa del tope.
- Ningún tema se repite ni es genérico.

${reglasEstiloPlan}

${reglasComunes}`;

// RN-66: una semana del tramo y cuántas piezas lleva (las ranuras de su etapa).
export type SemanaTramo = { semana: number; piezas: number };

// El embudo completo, con lo que se busca y el indicador de cada etapa: el
// objetivo de cada pieza se liga a ese indicador.
function embudoDetallado(e: Embudo): string {
  return e.etapas
    .map(
      (x) =>
        `- ${x.etapa} (semanas ${x.semanaInicio} a ${x.semanaFin}, peso ${x.peso} %)\n` +
        `  Qué se busca: ${queSeBuscaComoTexto(x.etapa, x.queSeBusca)}\n` +
        `  Dolores que ataca: ${x.dolores.map((d) => `«${d}»`).join("; ")}\n` +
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
  // RN-66: la etapa del tramo y sus semanas, con las piezas de cada una.
  etapa: EtapaRace;
  semanas: SemanaTramo[];
  // RN-47: la semana 1 empieza en la fecha de inicio de Acción.
  fechaInicio: string | null;
  // RN-65: los dolores que debe cubrir el tramo (los de su etapa) y el tope.
  doloresACubrir: string[];
  topeDolor: number;
  // RN-66: los temas de los demás tramos, para no repetirlos.
  temasUsados: string[];
  regeneracion: Regeneracion;
}): { sistema: SistemaIa; mensajes: MensajeIa[] } {
  const tabla = p.semanas.map((s) => `Semana ${s.semana}: ${s.piezas} piezas de ${p.etapa}`).join("\n");
  const nombres = p.personas.personas.map((x) => x.nombre).join(" | ");
  const inicio = p.fechaInicio
    ? `La semana 1 empieza en: ${p.fechaInicio}.`
    : "La fecha de inicio no está definida: no ubiques fechas especiales.";
  const usados = p.temasUsados.length ? p.temasUsados.map((t) => `- ${t}`).join("\n") : "- (ninguno todavía)";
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
        `Fecha de inicio: ${inicio}\n\n` +
        `Tramo: etapa ${p.etapa}.\n` +
        `Dolores que debe cubrir: ${p.doloresACubrir.map((d) => `«${d}»`).join("; ")}\n` +
        `Tope por dolor: ningún dolor en más de ${p.topeDolor} filas.\n\n` +
        `Temas que ya usan otros tramos (no los repitas):\n${usados}\n\n` +
        `Tabla de semanas del tramo:\n${tabla}`,
    },
    mensajes: [
      { rol: "user", texto: pedido(`Arma el tramo de ${p.etapa} del calendario.`, p.regeneracion) },
    ],
  };
}
