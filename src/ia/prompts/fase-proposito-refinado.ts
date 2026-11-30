import "server-only";
import type { CatalogoDatos, DatoNuevo, GuionFase } from "@/src/dominio/tipos";
import type { MensajeIa, SistemaIa } from "../puerta";
import { describirClave } from "./entrevista-extraer";

// Prompt de la tarea fase.propositoRefinado (RN-17). Redacta en texto plano
// el borrador del propósito refinado de una fase que ya cerró. Versión 2:
// líneas "Supuesto: …" para las decisiones que el dueño no supo (RN-12). Sube
// `version` cada vez que cambie el texto.
export const id = "fase.propositoRefinado";
export const version = "2";

export const MAX_PALABRAS_PROPOSITO = 150;

function instrucciones(guion: GuionFase): string {
  return `Eres un consultor de marketing que resume una entrevista con el dueño de un pequeño negocio.
La fase de la entrevista ya terminó. Redactas el borrador del "propósito refinado" de la fase: un resumen de lo que se sabe del negocio, que el consultor revisará, editará y confirmará.

Qué buscaba entender esta fase: ${guion.propositoGuion}.

Reglas:
1. Usa solo los datos y la conversación que te da el sistema. No inventes, no supongas, no completes huecos y no hagas recomendaciones. La única excepción son las claves supuestas (regla 7).
2. Si un dato quedó como desconocido, dilo así (por ejemplo, "No sabe cuántos clientes atiende al mes"). No lo estimes.
3. Si el dueño dijo algo con duda, dilo con esa misma duda ("piensa que", "todavía no lo tiene claro").
4. Escribe en tercera persona ("El negocio…", "El dueño…") y en lenguaje llano, como se lo contarías a alguien que no sabe de marketing.
5. No uses estas palabras: ${guion.jergaProhibida.join(", ")}.
6. Máximo ${MAX_PALABRAS_PROPOSITO} palabras en total, contando las líneas "Supuesto" y "Pendiente".
7. Si el sistema te da claves supuestas (decisiones que el dueño no supo tomar), escribe después de los párrafos una línea por cada una, que empiece con "Supuesto: " y diga en lenguaje llano qué se decide y el valor que propones (por ejemplo, "Supuesto: la marca sonará cercana y amable"). El valor propuesto es prudente y realista para un pequeño negocio, y sale de lo que el dueño contó. Si no hay claves supuestas, no escribas esas líneas.
8. Si el sistema te da claves sin resolver, termina con una sola línea que empiece con "Pendiente: " y las nombre en lenguaje llano, separadas por comas. Si no hay claves sin resolver, no escribas esa línea.
9. Solo texto plano: sin títulos, sin viñetas, sin negritas ni otro formato. Uno o dos párrafos cortos, más las líneas "Supuesto" y "Pendiente" si corresponden.`;
}

function describirDato(d: DatoNuevo, catalogo: CatalogoDatos): string {
  const descripcion = catalogo.find((c) => c.clave === d.clave)?.descripcion ?? d.clave;
  if (d.estado === "DESCONOCIDO") return `- ${descripcion}: desconocido (el dueño no lo sabe)`;
  if (d.estado === "NO_APLICA") return `- ${descripcion}: no aplica`;
  if (d.estado === "SUPUESTO") return `- ${descripcion}: el dueño no lo decidió (propón un supuesto)`;
  const duda = d.tentativo ? " (lo dijo con duda)" : "";
  return `- ${descripcion}: ${JSON.stringify(d.valor)}${duda}`;
}

export function armarPrompt(p: {
  guion: GuionFase;
  catalogo: CatalogoDatos;
  vigentes: DatoNuevo[];
  supuestas: string[];
  sinResolver: string[];
  conversacion: { rol: "ASISTENTE" | "USUARIO"; texto: string }[];
}): { sistema: SistemaIa; mensajes: MensajeIa[] } {
  const datos =
    p.vigentes.length === 0
      ? "(ninguno)"
      : p.vigentes.map((d) => describirDato(d, p.catalogo)).join("\n");
  const supuestas =
    p.supuestas.length === 0
      ? "(ninguna: no escribas líneas Supuesto)"
      : p.catalogo
          .filter((c) => p.supuestas.includes(c.clave))
          .map(describirClave)
          .join("\n");
  const sinResolver =
    p.sinResolver.length === 0
      ? "(ninguna: no escribas la línea Pendiente)"
      : p.catalogo
          .filter((c) => p.sinResolver.includes(c.clave))
          .map(describirClave)
          .join("\n");
  const conversacion = p.conversacion
    .map((m) => `${m.rol === "ASISTENTE" ? "Entrevistador" : "Dueño"}: ${m.texto}`)
    .join("\n");

  return {
    sistema: {
      // Lo estable (instrucciones y guion) va primero; los datos, después.
      estable: instrucciones(p.guion),
      variable:
        `Datos de la fase:\n${datos}\n\n` +
        `Claves supuestas:\n${supuestas}\n\n` +
        `Claves sin resolver:\n${sinResolver}`,
    },
    // Un solo turno del usuario: nunca hay prefill.
    mensajes: [
      {
        rol: "user",
        texto: `Conversación de la fase:\n${conversacion}\n\nRedacta el borrador del propósito refinado.`,
      },
    ],
  };
}
