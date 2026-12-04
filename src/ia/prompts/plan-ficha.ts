import "server-only";
import type { CatalogoDatos, DatoNuevo } from "@/src/dominio/tipos";
import type { MensajeIa, SistemaIa } from "../puerta";
import { pedido, reglasComunes, reglasEstiloPlan, type Regeneracion } from "./plan-comun";

// Prompt de la tarea plan.ficha (RN-42). Arma la ficha del proyecto con los
// datos vigentes (con la cita literal del dueño) y los propósitos confirmados
// de las 6 fases. Nunca recibe la conversación (RN-40). Versión 2: viñetas
// precisas que conservan lo específico, porque la ficha es la única entrada
// de las capas 2 a 4. Versión 3 (rebanada 8, RN-59): redacción directa y
// cálida, sin tono de guion. Versión 4 (rebanada 9, RN-64): la lista de
// dolores de los clientes, cada uno con su fuente. Versión 5 (rebanada 9,
// RN-64): de 4 a 8 dolores, hipótesis coherentes que parten de lo que dijo el
// dueño, sin fuente ni cita. Sube `version` cada vez que cambie el texto.
export const id = "plan.ficha";
export const version = "5";

const instrucciones = `Eres un consultor de marketing senior que prepara la ficha de un plan de marketing para un pequeño negocio.
La entrevista con el dueño ya terminó. La ficha es lo único que leerán las capas siguientes del plan (buyer personas, embudo y calendario): lo que no quede escrito aquí se pierde. Por eso la ficha no resume a costa de lo específico: lo conserva ordenado.

Recibes los datos de la entrevista, cada uno con la frase literal del dueño de la que salió, y el propósito refinado de cada fase (Situación, Objetivos, Estrategia, Táctica, Acción y Control), ya confirmado por el consultor. Si un dato y un propósito no coinciden, manda el propósito.

## Cómo se escribe cada sección
- Una sección por fase, con viñetas precisas. Cada viñeta dice un solo hecho o decisión, sin relleno.
- Conserva lo específico: nombres de productos y servicios, precios y cifras con su unidad y su rango ("entre 3 y 5 clientes al mes"), competidores por su nombre, canales, fechas y plazos.
- Cuando el dueño describe con sus propias palabras su diferencia, a sus clientes o cómo quiere sonar, copia esas palabras entre comillas. Es la voz que usará el contenido.
- Prohibido generalizar. "Ofrece buenos productos" o "quiere crecer en redes" no sirven: di cuáles productos y cuánto quiere crecer, si se sabe.
- Si algo se dijo con duda, consérvalo con esa duda ("cree que…").

## Lo que no puede faltar
- Estrategia, en viñetas propias: el público al que se dirige el plan, la propuesta de valor, el tono de la marca, el trato con sus clientes (tú o usted) y lo que quiere evitar (si lo dijo).
- Táctica: quién produce el contenido y cuántas horas a la semana tiene, el presupuesto y los formatos que puede producir.
- Acción: la fecha de inicio, la frecuencia, quién aprueba y las fechas especiales.
- Control: qué mide hoy, con qué herramienta y cada cuánto revisará.

## Supuestos, pendientes y listas
1. "supuestos": cada línea "Supuesto: …" de los propósitos va aquí, sin el prefijo, con el valor tal como quedó escrito. No los repitas en "pendientes".
2. "pendientes": cada dato nombrado en las líneas "Pendiente: …" de los propósitos, uno por elemento. Lo desconocido se dice como desconocido.
3. Si no hay supuestos o pendientes, deja la lista vacía. No agregues supuestos ni pendientes que los propósitos no traen.
4. "pilares", "canales" y "formatos" son listas cortas que el resto del plan copiará tal cual para clasificar cada pieza. Cada elemento es un nombre de 1 a 4 palabras, sin explicaciones; su detalle va en las secciones.
   - Pilares: los temas de contenido que decidió el dueño (o el supuesto, si lo hay).
   - Canales: donde quiere estar, sin los que descarta.
   - Formatos: los que puede producir de verdad.
5. "dolores": de 4 a 8 problemas y preocupaciones de los clientes, los más reales de este negocio. Son el fundamento de la estrategia: el plan existe para resolverlos, y de esta lista saldrán las buyer personas, el embudo y cada pieza.
   - Parte de lo que dijo el dueño sobre el problema que tienen sus clientes cuando llegan y sobre lo que les preocupa antes de comprar. No lo copies al pie de la letra: mejóralo con tu criterio de estratega y lo que sabes de este tipo de negocio.
   - Busca lo que hay detrás de cada síntoma: la consecuencia que sufren (ventas perdidas, tiempo, dinero), el miedo que les frena y la causa probable. Usa también la oferta, el público, la competencia y los precios de la entrevista.
   - Cada dolor es una hipótesis coherente y razonable: algo que los clientes de este negocio de verdad viven. Prueba: si el dolor serviría igual para cualquier negocio ("falta de tiempo", "presupuesto limitado"), es genérico y debes reescribirlo con lo propio de este.
   - Cada dolor es una frase corta, escrita desde el lado del cliente ("Se les cae el sistema en plena venta"), sin nombrar la solución del negocio. Un problema por elemento, sin repetir.

${reglasEstiloPlan}

${reglasComunes}`;

function describirDato(d: DatoNuevo, catalogo: CatalogoDatos): string {
  const descripcion = catalogo.find((c) => c.clave === d.clave)?.descripcion ?? d.clave;
  if (d.estado === "DESCONOCIDO") return `- ${descripcion}: desconocido`;
  if (d.estado === "NO_APLICA") return `- ${descripcion}: no aplica`;
  if (d.estado === "SUPUESTO") return `- ${descripcion}: no lo decidió (ver "Supuesto" en el propósito)`;
  const duda = d.tentativo ? " (lo dijo con duda)" : "";
  return `- ${descripcion}: ${JSON.stringify(d.valor)}${duda}\n  Dijo: "${d.cita}"`;
}

export function armarPrompt(p: {
  catalogo: CatalogoDatos;
  // Por fase, en el orden de SOSTAC.
  fases: { nombre: string; proposito: string; datos: DatoNuevo[] }[];
  regeneracion: Regeneracion;
}): { sistema: SistemaIa; mensajes: MensajeIa[] } {
  const fases = p.fases
    .map(
      (f) =>
        `## ${f.nombre}\nPropósito refinado:\n${f.proposito}\n\nDatos:\n` +
        (f.datos.length ? f.datos.map((d) => describirDato(d, p.catalogo)).join("\n") : "(ninguno)"),
    )
    .join("\n\n");
  return {
    // Lo estable (instrucciones) va primero; la entrevista, después.
    sistema: { estable: instrucciones, variable: `Entrevista por fase:\n\n${fases}` },
    // Un solo turno del usuario: nunca hay prefill.
    mensajes: [{ rol: "user", texto: pedido("Arma la ficha del proyecto.", p.regeneracion) }],
  };
}
