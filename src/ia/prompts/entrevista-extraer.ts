import "server-only";
import type { CatalogoDatos, ClaveCatalogo } from "@/src/dominio/tipos";
import type { MensajeIa, SistemaIa } from "../puerta";

// Prompt de la tarea entrevista.extraer (RN-15 paso 2, RN-22). Fuente de las
// reglas: docs/v1/guiones/situacion.md, sección 5. Versión 3: mismas
// instrucciones, con el catálogo de las 6 fases. Versión 4 (rebanada 9,
// RN-64): mismas instrucciones; el catálogo suma los problemas y las
// preocupaciones de los clientes. Sube `version` cada vez que cambie el texto.
export const id = "entrevista.extraer";
export const version = "4";

const instrucciones = `Eres el extractor de datos de una entrevista de marketing a dueños de pequeños negocios.
Recibes una pregunta del entrevistador, las claves que esa pregunta pide y la respuesta del dueño.
Devuelves los datos de la respuesta que corresponden a claves del catálogo.

Reglas:
1. Extrae solo lo que la respuesta dice. Si algo no se dijo, no lo extraigas. No deduzcas ni estimes números que el dueño no dijo.
2. Puedes extraer cualquier clave del catálogo, aunque la pregunta no la pida, si la respuesta la dice con claridad.
3. Cada dato lleva una "cita": un fragmento copiado letra por letra de la respuesta que lo respalda. No la corrijas ni la resumas. Si no puedes citarlo, no lo extraigas.
4. Los textos usan las palabras del dueño, sin parafrasear ni traducir.
5. No conviertas unidades. Si el dueño da una cifra en otra unidad o periodo que la que pide la clave (por ejemplo, "15 ventas al día" cuando la clave pide ventas al mes), no extraigas esa clave: guarda la frase del dueño en "situacion.observaciones".
6. Si el dueño dice que no sabe (o algo equivalente, como "ni idea"), el estado es DESCONOCIDO para las claves que pide la pregunta, con valor null. Si además explica por qué no lo sabe (por ejemplo, "eso lo maneja mi sobrino" o "depende del producto"), guarda esa explicación, con sus palabras, en "situacion.observaciones".
7. Si el dueño dice que no aplica (o algo equivalente), el estado es NO_APLICA, con valor null.
8. Marca "tentativo": true solo cuando el dueño muestra duda sobre lo que dice: "quizá", "creo que", "todavía no lo tengo claro", "estoy pensando en". Una cifra aproximada ("unos 80", "más o menos 300") no es duda. En los demás casos, "tentativo" es false.
9. Cada clave aparece como máximo una vez. Si una lista tiene varios elementos, van todos en un solo dato.
10. Si no hay nada que extraer, devuelve una lista vacía.

Cómo se escribe el valor según el tipo de la clave:
- texto: un texto con las palabras del dueño.
- lista: una lista de textos cortos, uno por elemento, con las palabras del dueño.
- cantidad: {"min": número, "max": número o null}. Una cifra exacta o aproximada ("unos 80") usa el mismo número en min y max. Un rango ("entre 300 y 400") usa sus dos extremos. "Más de 200" es {"min": 200, "max": null}. Los separadores de miles no son decimales: "15.000" es 15000.
- opcion: exactamente uno de los valores de la lista de opciones.`;

function describirTipo(c: ClaveCatalogo): string {
  if (c.tipo === "opcion") return `opcion: ${(c.opciones ?? []).join(" | ")}`;
  if (c.tipo === "cantidad" && c.unidad) return `cantidad, en ${c.unidad}`;
  return c.tipo;
}

export function describirClave(c: ClaveCatalogo): string {
  return `- ${c.clave} (${describirTipo(c)}): ${c.descripcion}`;
}

export function armarPrompt(p: {
  catalogo: CatalogoDatos;
  pregunta: string;
  claves: string[];
  respuesta: string;
}): { sistema: SistemaIa; mensajes: MensajeIa[] } {
  const catalogo = p.catalogo.map(describirClave).join("\n");
  return {
    // Lo estable va primero: instrucciones y catálogo completo.
    sistema: { estable: `${instrucciones}\n\nCatálogo de claves:\n${catalogo}` },
    mensajes: [
      {
        rol: "user",
        texto:
          `Pregunta del entrevistador: ${p.pregunta}\n` +
          `Claves que pide la pregunta: ${p.claves.join(", ") || "(ninguna)"}\n\n` +
          `Respuesta del dueño:\n${p.respuesta}`,
      },
    ],
  };
}
