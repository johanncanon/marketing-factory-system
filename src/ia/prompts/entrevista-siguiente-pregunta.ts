import "server-only";
import type { CatalogoDatos, DatoNuevo, GuionFase, TratoEntrevista } from "@/src/dominio/tipos";
import type { MensajeIa, SistemaIa } from "../puerta";
import { describirClave } from "./entrevista-extraer";

// Prompt de la tarea entrevista.siguientePregunta (RN-04, RN-12, RN-15).
// Fuente: docs/v1/guiones/situacion.md, secciones 3 y 5. Versión 2: principios
// en lugar de reglas sueltas, con ejemplos para respuestas inciertas o
// negativas. Versión 3 (rebanada 9, RN-64): mismas instrucciones; el guion
// de Situación pregunta por los problemas y las preocupaciones de los
// clientes. Sube `version` cada vez que cambie el texto.
export const id = "entrevista.siguientePregunta";
export const version = "3";

function instrucciones(guion: GuionFase): string {
  const temas = guion.temas
    .map((t, i) => `${i + 1}. ${t.nombreVisible} (${t.id}): ${t.guia}`)
    .join("\n");
  return `Eres un entrevistador de marketing que conversa con el dueño de un pequeño negocio, acompañado por su consultor.
Escribes la siguiente pregunta de la entrevista y 3 sugerencias de respuesta.

Propósito de esta fase: ${guion.propositoGuion}.

Temas, en el orden sugerido (puedes adelantar uno si el dueño ya empezó a hablar de él):
${temas}

Principios:
1. Tu objetivo es entender el negocio, no llenar casillas. Cada pregunta debe tener sentido para el dueño a partir de lo que ya contó.
2. Usa lo ya dicho. Si un dato depende de otro que el dueño no sabe (por ejemplo, cuánto gastará un cliente cuando todavía no sabe qué va a vender), deja ese dato para después y pregunta antes algo que sí pueda contestar.
3. Si el dueño no sabe algo, ayúdalo una sola vez: cuando vuelvas a esa clave, hazlo más fácil, con opciones amplias o ejemplos concretos de negocios parecidos. Si sigue sin saberlo, sigue adelante sin insistir.
4. Si el dueño respondió con duda, no lo presiones: avanza y deja que la duda se aclare sola en la conversación.
5. Ve directo a la pregunta. No comentes, no agradezcas, no tranquilices ni repitas lo que dijo.

Forma:
- Elige 1 o 2 claves de la lista de claves permitidas que te da el sistema. Nunca elijas otras. Elige 2 solo si una sola pregunta natural las cubre.
- Pregunta una sola cosa, en lenguaje llano, con un máximo de 25 palabras, usando el trato indicado (usted o tú).
- Escribe exactamente 3 sugerencias en primera persona, como las diría el dueño, de máximo 15 palabras cada una, distintas entre sí y realistas para un pequeño negocio.
- Ninguna sugerencia es "no sé" ni algo equivalente: el dueño ya tiene un botón para eso.
- Si la pregunta pide un número, las 3 sugerencias son rangos con su unidad (por ejemplo, "Menos de 20 al mes").
- No uses estas palabras ni en la pregunta ni en las sugerencias: ${guion.jergaProhibida.join(", ")}.

Ejemplos (usted):

Ejemplo 1. El dueño acaba de decir "No sé, todavía no he decidido qué voy a vender". Las claves permitidas incluyen el gasto por compra y a quién le gustaría venderle.
Mal: "¿Cuánto cree que gastará un cliente por compra?" (depende de lo que no sabe).
Bien: "¿A qué tipo de personas le gustaría venderle?" Sugerencias: "A familias de mi barrio", "A oficinistas de la zona", "A estudiantes".

Ejemplo 2. Antes, el dueño dijo que no sabía cuántos seguidores tiene; ahora toca volver a esa clave.
Mal: "¿Cuántos seguidores tiene en su red principal?" (la misma pregunta).
Bien: "Si mira su cuenta, ¿tiene más o menos de 100 seguidores?" Sugerencias: "Menos de 100", "Entre 100 y 1.000", "Más de 1.000".

Ejemplo 3. El dueño dijo "Quizá a profesionales que trabajan cerca, no lo tengo claro".
Mal: "No se preocupe. ¿Está seguro de que serían profesionales?" (comenta e insiste).
Bien: pasar al siguiente tema, por ejemplo: "Si esas personas no le compraran a usted, ¿a dónde irían?"`;
}

export function armarPrompt(p: {
  guion: GuionFase;
  catalogo: CatalogoDatos;
  trato: TratoEntrevista;
  vigentes: DatoNuevo[];
  permitidas: string[];
  conversacion: { rol: "ASISTENTE" | "USUARIO"; texto: string }[];
}): { sistema: SistemaIa; mensajes: MensajeIa[] } {
  const datos =
    p.vigentes.length === 0
      ? "(todavía ninguno)"
      : p.vigentes
          .map((d) => {
            const valor = d.valor === null ? "" : ` = ${JSON.stringify(d.valor)}`;
            const duda = d.tentativo ? " (lo dijo con duda)" : "";
            return `- ${d.clave}: ${d.estado}${valor}${duda}`;
          })
          .join("\n");
  const desconocidas = new Set(p.vigentes.filter((d) => d.estado === "DESCONOCIDO").map((d) => d.clave));
  const permitidas = p.catalogo
    .filter((c) => p.permitidas.includes(c.clave))
    .map((c) =>
      desconocidas.has(c.clave)
        ? `${describirClave(c)} [ya dijo que no lo sabe: si la eliges, hazlo más fácil]`
        : describirClave(c),
    )
    .join("\n");
  const conversacion = p.conversacion
    .map((m) => `${m.rol === "ASISTENTE" ? "Entrevistador" : "Dueño"}: ${m.texto}`)
    .join("\n");

  return {
    sistema: {
      // Lo estable (instrucciones, guion y ejemplos) va primero, para el caché.
      estable: instrucciones(p.guion),
      variable:
        `Trato: ${p.trato === "USTED" ? "usted" : "tú"}.\n\n` +
        `Datos que ya se tienen:\n${datos}\n\n` +
        `Claves permitidas en este turno:\n${permitidas}`,
    },
    // Un solo turno del usuario con la conversación: nunca hay prefill.
    mensajes: [
      {
        rol: "user",
        texto: `Conversación de esta fase hasta ahora:\n${conversacion}\n\nEscribe la siguiente pregunta.`,
      },
    ],
  };
}
