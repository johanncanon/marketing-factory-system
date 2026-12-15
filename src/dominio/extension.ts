import { normalizarTexto } from "./entrevista";

// Extensión y contenido por formato (rebanada 9, RN-63) como funciones puras.
// Cada campo de una pieza tiene un largo de referencia. En la muestra, el
// código avisa los campos fuera de rango, sin bloquear (como RN-59). Desde la
// rebanada 11, el chequeo estructural los rechaza.

// Lo mínimo de una pieza que revisan estas reglas.
export type FormatoExtension =
  | { tipo: "CARRUSEL"; diapositivas: string[] }
  | { tipo: "VIDEO"; escenas: { seVe: string; seDice: string }[]; duracionSegundos: number }
  | { tipo: "IMAGEN"; titular: string; apoyo: string; descripcionVisual: string }
  | { tipo: "TEXTO" }
  | { tipo: "CORREO"; asunto: string; preencabezado: string }
  | { tipo: "BLOG"; titulo: string; metaDescripcion: string; palabrasClave: string[]; subtitulos: string[] }
  | { tipo: "PAGINA"; titular: string; subtitulo: string; secciones: string[] };

export type PiezaExtension = {
  gancho: string;
  cuerpo: string;
  hashtags: string[];
  formato: FormatoExtension;
};

export type AvisoExtension = { campo: string; mensaje: string };

type Rango = { min: number; max: number };

// RN-63: los largos de referencia (palabras, salvo donde dice caracteres).
export const LARGOS = {
  ganchoCaracteres: 140,
  hashtags: { min: 3, max: 5 },
  cuerpo: {
    TEXTO: { min: 150, max: 300 },
    IMAGEN: { min: 80, max: 150 },
    CARRUSEL: { min: 30, max: 80 },
    VIDEO: { min: 30, max: 80 },
    CORREO: { min: 120, max: 250 },
    BLOG: { min: 700, max: 900 },
  } as Partial<Record<FormatoExtension["tipo"], Rango>>,
  imagen: { titular: 8, apoyo: 15, descripcionVisual: 40, frases: { min: 2, max: 3 } },
  carrusel: { diapositivas: { min: 5, max: 10 }, palabrasPorDiapositiva: 25 },
  video: { segundos: { min: 20, max: 60 }, seVe: 12, palabrasPorSegundo: 2.5 },
  correo: { asuntoCaracteres: 50, preencabezadoCaracteres: { min: 40, max: 90 } },
  blog: { tituloCaracteres: 60, metaDescripcionCaracteres: 155, subtitulos: 4 },
  pagina: { titular: 10, subtitulo: 25, secciones: { min: 3, max: 5 }, palabrasPorSeccion: { min: 40, max: 120 } },
} as const;

// Tipos sin hashtags (RN-63).
const sinHashtags: FormatoExtension["tipo"][] = ["BLOG", "CORREO", "PAGINA"];

export function contarPalabras(texto: string): number {
  return texto.split(/\s+/).filter(Boolean).length;
}

const caracteres = (texto: string) => [...texto.trim()].length;

function contarFrases(texto: string): number {
  return texto.split(/[.!?…]+/).filter((f) => f.trim() !== "").length;
}

const fuera = (n: number, r: Rango) => n < r.min || n > r.max;

// Un título en su propia línea, aunque lleve "#", negrita o dos puntos.
function lineaComoTitulo(linea: string): string {
  return normalizarTexto(linea.replace(/^[\s#*_>-]+/, "").replace(/[\s*_:]+$/, ""));
}

// RN-63: reparte el cuerpo de un blog o una página por sus títulos, cada uno
// en su propia línea. El texto de una sección va hasta el título siguiente.
export function seccionesDelCuerpo(
  cuerpo: string,
  titulos: string[],
): { titulo: string; texto: string; encontrada: boolean }[] {
  const lineas = cuerpo.split("\n");
  const buscados = titulos.map((t) => lineaComoTitulo(t));
  const posiciones = buscados.map((b) => lineas.findIndex((l) => b !== "" && lineaComoTitulo(l) === b));
  return titulos.map((titulo, i) => {
    const inicio = posiciones[i];
    if (inicio === -1) return { titulo, texto: "", encontrada: false };
    const siguientes = posiciones.filter((p) => p > inicio);
    const fin = siguientes.length ? Math.min(...siguientes) : lineas.length;
    return { titulo, texto: lineas.slice(inicio + 1, fin).join("\n").trim(), encontrada: true };
  });
}

// RN-51 y RN-63: el cuerpo de un blog o una página en partes, para mostrarlo:
// lo que va antes del primer título (sin título) y cada título con su texto.
export function partesDelCuerpo(cuerpo: string, titulos: string[]): { titulo: string | null; texto: string }[] {
  const buscados = new Map(titulos.map((t) => [lineaComoTitulo(t), t.trim()]));
  const partes: { titulo: string | null; lineas: string[] }[] = [{ titulo: null, lineas: [] }];
  for (const linea of cuerpo.split("\n")) {
    const titulo = buscados.get(lineaComoTitulo(linea));
    if (titulo && lineaComoTitulo(linea) !== "") partes.push({ titulo, lineas: [] });
    else partes[partes.length - 1].lineas.push(linea);
  }
  return partes
    .map((p) => ({ titulo: p.titulo, texto: p.lineas.join("\n").trim() }))
    .filter((p) => p.titulo !== null || p.texto !== "");
}

// RN-61 y RN-63: las líneas del cuerpo tal cual (lo que se copia), marcando
// cuáles son un subtítulo del blog o un título de sección de la página, para
// resaltarlas sin cambiar el texto.
export function lineasDelCuerpo(cuerpo: string, titulos: string[]): { texto: string; esTitulo: boolean }[] {
  const buscados = new Set(titulos.map(lineaComoTitulo).filter(Boolean));
  return cuerpo.split("\n").map((texto) => ({ texto, esTitulo: buscados.has(lineaComoTitulo(texto)) }));
}

// RN-63: devuelve un aviso por cada campo fuera de su rango; vacío si cumple.
export function problemasExtension(pieza: PiezaExtension): AvisoExtension[] {
  const avisos: AvisoExtension[] = [];
  const avisar = (campo: string, mensaje: string) => avisos.push({ campo, mensaje });
  const f = pieza.formato;

  const gancho = caracteres(pieza.gancho);
  if (gancho > LARGOS.ganchoCaracteres) {
    avisar("gancho", `El gancho tiene ${gancho} caracteres; el máximo es ${LARGOS.ganchoCaracteres}.`);
  }

  const rangoCuerpo = LARGOS.cuerpo[f.tipo];
  const cuerpo = contarPalabras(pieza.cuerpo);
  if (rangoCuerpo && fuera(cuerpo, rangoCuerpo)) {
    avisar("cuerpo", `El cuerpo tiene ${cuerpo} palabras; debe tener de ${rangoCuerpo.min} a ${rangoCuerpo.max}.`);
  }

  const hashtags = pieza.hashtags.length;
  if (sinHashtags.includes(f.tipo)) {
    if (hashtags > 0) avisar("hashtags", `Tiene ${hashtags} hashtags; este formato no los usa.`);
  } else if (hashtags > 0 && fuera(hashtags, LARGOS.hashtags)) {
    avisar("hashtags", `Tiene ${hashtags} hashtags; deben ser de ${LARGOS.hashtags.min} a ${LARGOS.hashtags.max}.`);
  }

  switch (f.tipo) {
    case "IMAGEN": {
      const l = LARGOS.imagen;
      const titular = contarPalabras(f.titular);
      if (titular > l.titular) avisar("titular", `El titular tiene ${titular} palabras; el máximo es ${l.titular}.`);
      const apoyo = contarPalabras(f.apoyo);
      if (apoyo > l.apoyo) avisar("apoyo", `El apoyo tiene ${apoyo} palabras; el máximo es ${l.apoyo}.`);
      const descripcion = contarPalabras(f.descripcionVisual);
      if (descripcion > l.descripcionVisual) {
        avisar(
          "descripcionVisual",
          `La descripción visual tiene ${descripcion} palabras; el máximo es ${l.descripcionVisual}.`,
        );
      }
      const frases = contarFrases(f.descripcionVisual);
      if (fuera(frases, l.frases)) {
        avisar("descripcionVisual", `La descripción visual tiene ${frases} frases; debe tener de 2 a 3.`);
      }
      break;
    }
    case "CARRUSEL": {
      const l = LARGOS.carrusel;
      const n = f.diapositivas.length;
      if (fuera(n, l.diapositivas)) {
        avisar("diapositivas", `Tiene ${n} diapositivas; debe tener de ${l.diapositivas.min} a ${l.diapositivas.max}.`);
      }
      f.diapositivas.forEach((d, i) => {
        const p = contarPalabras(d);
        if (p > l.palabrasPorDiapositiva) {
          avisar("diapositivas", `La diapositiva ${i + 1} tiene ${p} palabras; el máximo es ${l.palabrasPorDiapositiva}.`);
        }
      });
      break;
    }
    case "VIDEO": {
      const l = LARGOS.video;
      if (fuera(f.duracionSegundos, l.segundos)) {
        avisar(
          "duracionSegundos",
          `El video dura ${f.duracionSegundos} segundos; debe durar de ${l.segundos.min} a ${l.segundos.max}.`,
        );
      }
      f.escenas.forEach((e, i) => {
        const p = contarPalabras(e.seVe);
        if (p > l.seVe) avisar("escenas", `En la escena ${i + 1}, lo que se ve tiene ${p} palabras; el máximo es ${l.seVe}.`);
      });
      const dicho = f.escenas.reduce((total, e) => total + contarPalabras(e.seDice), 0);
      const caben = Math.ceil(f.duracionSegundos * l.palabrasPorSegundo);
      if (dicho > caben) {
        avisar("escenas", `Lo que se dice tiene ${dicho} palabras; en ${f.duracionSegundos} segundos caben unas ${caben}.`);
      }
      break;
    }
    case "CORREO": {
      const l = LARGOS.correo;
      const asunto = caracteres(f.asunto);
      if (asunto > l.asuntoCaracteres) {
        avisar("asunto", `El asunto tiene ${asunto} caracteres; el máximo es ${l.asuntoCaracteres}.`);
      }
      const pre = caracteres(f.preencabezado);
      if (fuera(pre, l.preencabezadoCaracteres)) {
        avisar(
          "preencabezado",
          `El preencabezado tiene ${pre} caracteres; debe tener de ${l.preencabezadoCaracteres.min} a ${l.preencabezadoCaracteres.max}.`,
        );
      }
      break;
    }
    case "BLOG": {
      const l = LARGOS.blog;
      const titulo = caracteres(f.titulo);
      if (titulo > l.tituloCaracteres) {
        avisar("titulo", `El título tiene ${titulo} caracteres; el máximo es ${l.tituloCaracteres}.`);
      }
      const meta = caracteres(f.metaDescripcion);
      if (meta > l.metaDescripcionCaracteres) {
        avisar(
          "metaDescripcion",
          `La meta descripción tiene ${meta} caracteres; el máximo es ${l.metaDescripcionCaracteres}.`,
        );
      }
      if (f.subtitulos.length !== l.subtitulos) {
        avisar("subtitulos", `Tiene ${f.subtitulos.length} subtítulos; debe tener ${l.subtitulos}.`);
      }
      for (const s of seccionesDelCuerpo(pieza.cuerpo, f.subtitulos)) {
        if (!s.encontrada) avisar("subtitulos", `El subtítulo «${s.titulo.trim()}» no aparece en su propia línea del cuerpo.`);
      }
      break;
    }
    case "PAGINA": {
      const l = LARGOS.pagina;
      const titular = contarPalabras(f.titular);
      if (titular > l.titular) avisar("titular", `El titular tiene ${titular} palabras; el máximo es ${l.titular}.`);
      const subtitulo = contarPalabras(f.subtitulo);
      if (subtitulo > l.subtitulo) {
        avisar("subtitulo", `El subtítulo tiene ${subtitulo} palabras; el máximo es ${l.subtitulo}.`);
      }
      if (fuera(f.secciones.length, l.secciones)) {
        avisar("secciones", `Tiene ${f.secciones.length} secciones; debe tener de ${l.secciones.min} a ${l.secciones.max}.`);
      }
      for (const s of seccionesDelCuerpo(pieza.cuerpo, f.secciones)) {
        if (!s.encontrada) {
          avisar("secciones", `La sección «${s.titulo.trim()}» no aparece en su propia línea del cuerpo.`);
          continue;
        }
        const p = contarPalabras(s.texto);
        if (fuera(p, l.palabrasPorSeccion)) {
          avisar(
            "secciones",
            `La sección «${s.titulo.trim()}» tiene ${p} palabras; debe tener de ${l.palabrasPorSeccion.min} a ${l.palabrasPorSeccion.max}.`,
          );
        }
      }
      break;
    }
    case "TEXTO":
      break;
  }
  return avisos;
}
