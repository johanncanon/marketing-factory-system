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

// --- Frases de un texto corto (rebanada 8) -------------------------------------

// Un texto de la voz y tono de marca, frase por frase, para que no se lea como
// un bloque. Una etiqueta corta al inicio ("Ejemplo:") se separa para
// resaltarla; los numerales en línea ("1. … 2. …") se vuelven lista.
export type Frase =
  | { tipo: "frase"; etiqueta?: string; texto: string }
  | { tipo: "lista"; etiqueta?: string; items: string[] };

const MAX_PALABRAS_ETIQUETA_FRASE = 3;
const numeralEnLinea = /(?:^|\s)(\d+)[.)]\s+(?=\S)/g;

// Corta en frases después de . ! ? o …, sin cortar dentro de comillas.
function cortarFrases(texto: string): string[] {
  const frases: string[] = [];
  let actual = "";
  let enCita = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    actual += c;
    if (c === '"') enCita = !enCita;
    else if (c === "“") enCita = true;
    else if (c === "”") enCita = false;
    const cierra = /[.!?…]/.test(c) || ((c === '"' || c === "”") && /[.!?…]/.test(texto[i - 1] ?? ""));
    if (!enCita && cierra && /\s/.test(texto[i + 1] ?? " ")) {
      frases.push(actual.trim());
      actual = "";
    }
  }
  if (actual.trim()) frases.push(actual.trim());
  return frases.filter(Boolean);
}

function separarEtiqueta(frase: string): { etiqueta?: string; texto: string } {
  const m = /^([A-ZÁÉÍÓÚÑ¿][^:"“.]{0,40}):\s+([\s\S]+)$/.exec(frase);
  if (!m || palabras(m[1]) > MAX_PALABRAS_ETIQUETA_FRASE) return { texto: frase };
  return { etiqueta: m[1].trim(), texto: m[2].trim() };
}

export function frasesDeTexto(texto: string): Frase[] {
  const limpio = texto.trim();
  if (!limpio) return [];
  // Numerales en línea: la parte anterior es el título y cada numeral un punto.
  const numerales = [...limpio.matchAll(numeralEnLinea)];
  if (numerales.length >= 2 && numerales.every((m, i) => Number(m[1]) === i + 1)) {
    const inicio = numerales[0].index ?? 0;
    const titulo = limpio.slice(0, inicio).trim().replace(/:$/, "").trim();
    const items = numerales.map((m, i) => {
      const desde = (m.index ?? 0) + m[0].length;
      const hasta = i + 1 < numerales.length ? (numerales[i + 1].index ?? limpio.length) : limpio.length;
      return limpio.slice(desde, hasta).trim();
    });
    return [{ tipo: "lista", ...(titulo ? { etiqueta: titulo } : {}), items }];
  }
  return cortarFrases(limpio).map((f) => ({ tipo: "frase", ...separarEtiqueta(f) }));
}

// --- Forma del texto de una pieza (rebanada B) ----------------------------------

// RN-61: la forma de un campo de una pieza para leerlo mejor en la app, sin
// cambiar ni quitar un solo carácter: lo que se copia es el texto tal cual.
// Los párrafos se separan por líneas en blanco; una lista son líneas seguidas
// que empiezan con un numeral ("1." o "2)") o una viñeta ("-" o "•"), con su
// marcador intacto, y las líneas que siguen a un ítem son su continuación (ej.:
// "Se dice: …" en una escena). El párrafo que termina en ":" justo antes de una
// lista es su entrada. Las líneas marcadas como título (subtítulos de un blog
// o secciones de una página, src/dominio/extension.ts) van solas.

export type LineaConMarca = { texto: string; esTitulo: boolean };
export type ItemForma = { marcador: string; texto: string; continuacion: string[] };
export type BloqueForma =
  | { tipo: "titulo"; texto: string }
  | { tipo: "parrafo"; lineas: string[]; entrada: boolean }
  | { tipo: "lista"; ordenada: boolean; items: ItemForma[] };

// Lo mismo que `itemLista`, pero guarda el marcador tal cual.
const itemConMarcador = /^\s*(\d+[.)]|[-•])\s+(.*)$/;

export function formaDelTexto(lineas: LineaConMarca[]): BloqueForma[] {
  const bloques: BloqueForma[] = [];
  let parrafo: string[] = [];
  let lista: Extract<BloqueForma, { tipo: "lista" }> | null = null;
  const soltarParrafo = (entrada: boolean) => {
    if (parrafo.length) bloques.push({ tipo: "parrafo", lineas: parrafo, entrada });
    parrafo = [];
  };
  const cerrar = () => {
    soltarParrafo(false);
    if (lista) bloques.push(lista);
    lista = null;
  };

  for (const linea of lineas) {
    if (linea.texto.trim() === "") {
      cerrar();
      continue;
    }
    if (linea.esTitulo) {
      cerrar();
      bloques.push({ tipo: "titulo", texto: linea.texto });
      continue;
    }
    const item = itemConMarcador.exec(linea.texto);
    if (item) {
      if (!lista) {
        soltarParrafo(parrafo.at(-1)?.trimEnd().endsWith(":") ?? false);
        lista = { tipo: "lista", ordenada: /\d/.test(item[1]), items: [] };
      }
      lista.items.push({ marcador: item[1], texto: item[2], continuacion: [] });
      continue;
    }
    if (lista) lista.items[lista.items.length - 1].continuacion.push(linea.texto);
    else parrafo.push(linea.texto);
  }
  cerrar();
  return bloques;
}

// La primera letra en mayúscula, para mostrar (no cambia el dato).
export const mayuscula = (texto: string) => texto.charAt(0).toLocaleUpperCase("es") + texto.slice(1);

// Ficha del proyecto: una viñeta "Etiqueta: valor" ("Plazo: entre 6 y 8
// meses") se muestra con la etiqueta resaltada. Es etiqueta si empieza con una
// letra, no tiene puntos ni saltos de línea y mide hasta 40 caracteres y 6
// palabras: así una frase con dos puntos ("El negocio no vende. El dueño dijo:
// …") no cuenta. Si no hay etiqueta, `etiqueta` es null y el texto va entero.
const conEtiqueta = /^(\p{L}[^:.\n]{0,39}):\s+(\S[\s\S]*)$/u;

export function etiquetaDeVineta(texto: string): { etiqueta: string | null; valor: string } {
  const m = conEtiqueta.exec(texto);
  if (!m || palabras(m[1]) > MAX_PALABRAS_ETIQUETA) return { etiqueta: null, valor: texto };
  return { etiqueta: m[1], valor: m[2] };
}

// Voz y tono: el ícono de origen va pegado a la última palabra, para que no
// quede solo en una línea. Parte el texto en lo anterior y la última palabra
// (con su puntuación); los espacios del final no cuentan. Una "palabra" de
// más de 24 caracteres (un enlace, un hashtag largo) no se pega: dentro de un
// bloque que no se corta desbordaría, así que queda en `inicio`.
const MAX_ULTIMA_PALABRA = 24;

export function partirUltimaPalabra(texto: string): { inicio: string; ultima: string } {
  const limpio = texto.trimEnd();
  const corte = limpio.search(/\S+$/);
  if (corte < 0) return { inicio: "", ultima: "" };
  if (limpio.length - corte > MAX_ULTIMA_PALABRA) return { inicio: limpio, ultima: "" };
  return { inicio: limpio.slice(0, corte), ultima: limpio.slice(corte) };
}
