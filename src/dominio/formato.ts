// RN-44: en las viñetas de la ficha, el consultor marca el formato como en
// WhatsApp: *texto* en negrita y _texto_ en cursiva. La marca va pegada al
// texto, no cruza un salto de línea y no empieza ni termina dentro de una
// palabra; así "5 * 3" o "nombre_de_archivo" quedan como texto. Dos marcas
// iguales seguidas (la negrita de Markdown, **texto**) también quedan como
// texto, como en WhatsApp.

export type Tramo = { texto: string; negrita: boolean; cursiva: boolean };

// 1: lo anterior a la marca (inicio o un carácter que no es letra ni número);
// 2: la marca; 3: el texto marcado, sin espacios en los bordes ni la misma
// marca repetida en los bordes.
const marca = /(^|[^\p{L}\p{N}*_])([*_])(?!\2|\s)([^\n]*?\S)(?<!\2)\2(?![\p{L}\p{N}*_])/gu;

function partir(texto: string, negrita: boolean, cursiva: boolean): Tramo[] {
  const tramos: Tramo[] = [];
  let ultimo = 0;
  for (const m of texto.matchAll(marca)) {
    const inicio = (m.index ?? 0) + m[1].length;
    if (inicio > ultimo) tramos.push({ texto: texto.slice(ultimo, inicio), negrita, cursiva });
    const esNegrita = m[2] === "*";
    tramos.push(...partir(m[3], negrita || esNegrita, cursiva || !esNegrita));
    ultimo = (m.index ?? 0) + m[0].length;
  }
  if (ultimo < texto.length) tramos.push({ texto: texto.slice(ultimo), negrita, cursiva });
  return tramos;
}

// RN-44: el texto partido en tramos con su formato, para mostrarlo.
export function partesConFormato(texto: string): Tramo[] {
  return partir(texto, false, false);
}

// RN-44: el texto sin las marcas, para el Excel y para la IA.
export function sinFormato(texto: string): string {
  return partesConFormato(texto)
    .map((t) => t.texto)
    .join("");
}

export type PartesPilar = { nombre: string; descripcion: string };

// RN-44: un pilar que empieza con un título en negrita seguido de dos puntos,
// de un salto de línea o de una raya ("*Respaldo jurídico:* Hablar de…",
// "*Respaldo jurídico*\nHablar de…", "*Casos* — mostrar…") tiene ese título
// como nombre, sin los dos puntos, y lo demás como descripción. Se ignora una
// numeración o viñeta al inicio ("1. ", "- "). Un pilar entero en negrita es
// todo nombre. En cualquier otro caso ("*Café* de origen"), el nombre es el
// pilar entero, sin marcas.
export function partesPilar(pilar: string): PartesPilar {
  const tramos = partesConFormato(pilar.trim().replace(/^(?:\d+[.)]|[-•])\s+/, ""));
  let fin = 0;
  while (fin < tramos.length && tramos[fin].negrita) fin++;
  const titulo = tramos
    .slice(0, fin)
    .map((t) => t.texto)
    .join("");
  const resto = tramos
    .slice(fin)
    .map((t) => t.texto)
    .join("");
  const conSeparador = /:\s*$/.test(titulo) || /^[ \t]*(?::|\r?\n|[—–-][ \t])/.test(resto);
  const nombre = titulo.replace(/[\s:]+$/, "").trim();
  if (!nombre || (resto.trim() && !conSeparador)) return { nombre: sinFormato(pilar).trim(), descripcion: "" };
  const descripcion = resto
    .replace(/^[\s:—–-]+/, "")
    .replace(/\s+/g, " ")
    .trim();
  return { nombre, descripcion };
}

// RN-44: los pilares y los canales de la ficha se guardan con sus marcas para
// mostrarlas, pero las capas siguientes los copian y los comparan letra por
// letra (RN-45, RN-47): les llegan sin marcas, y de cada pilar solo su nombre.
// La descripción de los pilares va aparte, como contexto para la IA.
export function sinFormatoEnListas<T extends { pilares: string[]; canales: string[] }>(
  ficha: T,
): T & { detallePilares: PartesPilar[] } {
  const detallePilares = ficha.pilares.map(partesPilar);
  return {
    ...ficha,
    pilares: detallePilares.map((d) => d.nombre),
    canales: ficha.canales.map(sinFormato),
    detallePilares,
  };
}
