// Rebanada 7: reconoce la forma del cuerpo de una pieza para mostrarlo con
// estructura en vez de un solo bloque. No decide nada del negocio: solo lee
// párrafos, listas y secciones del tipo "Etiqueta: texto" que ya escribió la IA.

export type Bloque =
  | { tipo: "parrafo"; etiqueta?: string; texto: string }
  | { tipo: "lista"; ordenada: boolean; etiqueta?: string; items: string[] };

const MAX_PALABRAS_ETIQUETA = 6;
const itemLista = /^\s*(?:(\d+)[.)]|[-•])\s+(.*)$/;

// "Etiqueta:" al inicio del texto o después de un punto. Empieza con
// mayúscula (o ¿) y no contiene puntos ni otros dos puntos.
const etiqueta = /(^|[.!?…]\s+)([A-ZÁÉÍÓÚÑ¿][^.:;!?\n]{0,60}?):\s+/g;

const palabras = (texto: string) => texto.trim().split(/\s+/).length;

// Una sección con dos o más ";" se lee mejor como lista de ideas.
function seccion(etiquetaTexto: string | undefined, texto: string): Bloque {
  const partes = texto
    .split(";")
    .map((x) => x.trim().replace(/\.$/, ""))
    .filter(Boolean);
  if (partes.length >= 3) return { tipo: "lista", ordenada: false, etiqueta: etiquetaTexto, items: partes };
  return { tipo: "parrafo", etiqueta: etiquetaTexto, texto };
}

// Prosa de un bloque, cortada en secciones por sus etiquetas.
function prosa(texto: string): Bloque[] {
  const cortes: { inicio: number; finEtiqueta: number; etiqueta: string }[] = [];
  for (const m of texto.matchAll(etiqueta)) {
    const nombre = m[2].trim();
    if (palabras(nombre) > MAX_PALABRAS_ETIQUETA) continue;
    const inicio = (m.index ?? 0) + m[1].length;
    cortes.push({ inicio, finEtiqueta: (m.index ?? 0) + m[0].length, etiqueta: nombre });
  }
  if (cortes.length === 0) return [{ tipo: "parrafo", texto: texto.trim() }];

  const bloques: Bloque[] = [];
  const entrada = texto.slice(0, cortes[0].inicio).trim();
  if (entrada) bloques.push({ tipo: "parrafo", texto: entrada });
  cortes.forEach((c, i) => {
    const fin = i + 1 < cortes.length ? cortes[i + 1].inicio : texto.length;
    const cuerpo = texto.slice(c.finEtiqueta, fin).trim();
    if (cuerpo) bloques.push(seccion(c.etiqueta, cuerpo));
  });
  return bloques;
}

export function bloquesDeTexto(texto: string): Bloque[] {
  const bloques: Bloque[] = [];
  for (const trozo of texto.split(/\n\s*\n/)) {
    const lineas = trozo.split("\n").filter((l) => l.trim());
    let prosaPendiente: string[] = [];
    const soltarProsa = () => {
      if (prosaPendiente.length) bloques.push(...prosa(prosaPendiente.join(" ")));
      prosaPendiente = [];
    };

    for (let i = 0; i < lineas.length; i++) {
      if (!itemLista.test(lineas[i])) {
        prosaPendiente.push(lineas[i].trim());
        continue;
      }
      // Una lista: la línea anterior que termina en ":" es su título.
      const ultima = prosaPendiente.at(-1);
      const titulo = ultima?.endsWith(":") ? ultima.slice(0, -1).trim() : undefined;
      if (titulo) prosaPendiente.pop();
      soltarProsa();
      const ordenada = Boolean(itemLista.exec(lineas[i])?.[1]);
      const items: string[] = [];
      while (i < lineas.length && itemLista.test(lineas[i])) {
        items.push(itemLista.exec(lineas[i])![2].trim());
        i++;
      }
      i--;
      bloques.push({ tipo: "lista", ordenada, etiqueta: titulo, items });
    }
    soltarProsa();
  }
  return bloques;
}

// Partes de una línea con las frases entre comillas marcadas, para resaltarlas.
export function partesConCitas(texto: string): { texto: string; cita: boolean }[] {
  const partes: { texto: string; cita: boolean }[] = [];
  let ultimo = 0;
  for (const m of texto.matchAll(/["“]([^"”]+)["”]/g)) {
    const inicio = m.index ?? 0;
    if (inicio > ultimo) partes.push({ texto: texto.slice(ultimo, inicio), cita: false });
    partes.push({ texto: m[1], cita: true });
    ultimo = inicio + m[0].length;
  }
  if (ultimo < texto.length) partes.push({ texto: texto.slice(ultimo), cita: false });
  return partes;
}
