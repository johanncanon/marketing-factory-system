import "server-only";
import { formulas, intencionPorEtapa, intenciones } from "@/src/config/intencion";
import { LARGOS_FILA } from "@/src/dominio/calendario";
import { ordenRace } from "@/src/dominio/embudo";
import type { EtapaRace, Formula, Intencion } from "@/src/dominio/tipos";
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
// recibe los temas ya usados en otros tramos. Versión 9 (rebanada A, RN-47,
// RN-65 y RN-67): calendario de contenido con datos cortos. Cada fila suma el
// tipo, la intención y la fórmula (tabla de src/config/intencion.ts); el dolor
// es solo un dolor de la buyer persona; tema, CTA y escena tienen largo
// máximo; la escena y el objetivo son el brief del redactor. Sube `version`
// cada vez que cambie el texto.
export const id = "plan.esqueleto";
export const version = "10";

const lista = (valores: readonly string[]) => valores.join(" o ");

// RN-67: la tabla de intención y fórmulas, tal como está en la configuración.
const tablaIntencion =
  "Intenciones (Content Marketing Matrix):\n" +
  (Object.keys(intenciones) as Intencion[])
    .map((k) => `- ${k} (${intenciones[k].lado}): ${intenciones[k].definicion}.`)
    .join("\n") +
  "\n\nFórmulas de copy:\n" +
  (Object.keys(formulas) as Formula[]).map((k) => `- ${k}: ${formulas[k].pasos}.`).join("\n") +
  "\n\nPermitidas en cada etapa:\n" +
  ordenRace
    .map((e) => `- ${e}: intención ${lista(intencionPorEtapa[e].intenciones)}; fórmula ${lista(intencionPorEtapa[e].formulas)}.`)
    .join("\n");

const instrucciones = `Eres un estratega de contenidos senior. Planeas un tramo del calendario de contenidos de un pequeño negocio: las publicaciones de una etapa del embudo, con el plan que su consultor aprobó (ficha, buyer personas y embudo). Cada fila es una publicación con datos cortos, para quien programa y para el cliente; la escena y el objetivo son el brief del redactor. Cada fila debe dar para una pieza que solo este negocio podría publicar.

## Cómo piensas cada fila, en este orden
1. Buyer persona y uno de sus dolores. Prefiere los dolores de la etapa del tramo y alterna las buyer personas.
2. Pilar: entre los de la etapa, el ángulo desde el que mejor se habla de ese dolor. El tema nace del pilar.
3. Canal, formato y tipo: un canal donde esté ese grupo, un formato que el negocio pueda producir (mira en la ficha quién produce y cuántas horas tiene) y el tipo en que cabe.
4. Intención: entre las permitidas para la etapa, la que mejor encaja con la buyer persona, emocional o racional.
5. Fórmula: tú la eliges entre las permitidas para la etapa, según la intención, el dolor y el tema de la fila. Si la etapa permite más de una, varíalas dentro del tramo.
6. Tema, CTA, escena y objetivo.

## El momento de quien lee
- ALCANCE: nota el síntoma, aunque aún no lo llama problema; el negocio casi no aparece. CTA suave: seguir, guardar, compartir.
- INTERACCION: ya nombra el problema y compara caminos. CTA: comentar, responder, escribir por mensaje.
- CONVERSION: evalúa a quién contratar; la pieza resuelve una sola duda con el método y las condiciones del negocio. CTA: comprar, pedir, agendar o cotizar.
- FIDELIZACION: ya es cliente; la pieza cuida lo que le preocupa después de comprar e invita a recomendar. CTA: volver, recomendar, contar su experiencia.

## Intención y fórmula
${tablaIntencion}

## Tipos
CARRUSEL (carrusel, slides), VIDEO (reel, video, TikTok), IMAGEN (post con imagen, infografía, diagrama), TEXTO (solo texto), CORREO (correo, newsletter), BLOG (artículo) o PAGINA (página web, landing).

## Cada columna
- semana y etapa: las de la tabla del tramo. pilar, canal y formato: copiados de la ficha. persona: el nombre exacto de la buyer persona.
- dolor: un dolor de la buyer persona, copiado igual y sin « ». Nunca una necesidad ni una objeción.
- tema: hasta ${LARGOS_FILA.tema} palabras, con algo propio del negocio (un producto, un proceso, una situación de sus clientes). Si serviría para cualquier negocio del sector, es genérico. Mal: "Beneficios del café de especialidad". Bien: "Tostar cada martes: qué cambia en tu café".
- llamadoAccion (CTA): la acción, hasta ${LARGOS_FILA.llamadoAccion} palabras, posible en ese canal (ej.: "Escribir 'PLAN' por mensaje"). Nada genérico como "Más información".
- escena (brief): cuándo, dónde y qué hace la buyer persona al vivir ese dolor, hasta ${LARGOS_FILA.escena} palabras (ej.: "Un lunes a las 8, con la fila larga y el bus por pasar").
- objetivo (brief): qué piensa o hace quien lee después de verla, en una frase, sin nombrar el indicador.

## Cobertura y ritmo
- Cada dolor del tramo aparece en al menos una fila y ninguno pasa del tope.
- Ningún tema se repite, tampoco con otros tramos; una idea puede seguir como serie.
- Ubica las fechas especiales de la ficha que caigan en el tramo; si no es seguro, no las fuerces.
- No pongas dos filas seguidas con el mismo pilar, buyer persona y formato.

## Lo que no puedes hacer
- Inventar cifras, testimonios, clientes, premios, precios, promociones ni resultados, ni dar por hechos clientes o casos que la situación de clientes no confirma.
- Usar temas o estilos que la ficha dice evitar, o salirte de las listas.

## Antes de responder, revisa
- Cada semana tiene exactamente sus piezas, todas de la etapa del tramo.
- Intención y fórmula permitidas, fórmulas variadas y los largos de tema, CTA y escena.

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
        `Permitidas en este tramo: intención ${lista(intencionPorEtapa[p.etapa].intenciones)}; ` +
        `fórmula ${lista(intencionPorEtapa[p.etapa].formulas)}.\n` +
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
