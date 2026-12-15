import { describe, expect, it } from "vitest";
import { contarPalabras, lineasDelCuerpo, partesDelCuerpo, problemasExtension, seccionesDelCuerpo, type PiezaExtension } from "./extension";

const palabras = (n: number, palabra = "café") => Array(n).fill(palabra).join(" ");

const base = {
  gancho: "¿Tu café sabe a quemado cuando llegas tarde?",
  cuerpo: palabras(200),
  hashtags: ["#cafe", "#tueste", "#barrio"],
  formato: { tipo: "TEXTO" as const },
};

const campos = (pieza: PiezaExtension) => problemasExtension(pieza).map((p) => p.campo);

describe("contarPalabras", () => {
  it("RN-63: cuenta palabras separadas por espacios o saltos de línea", () => {
    expect(contarPalabras("  Hola,   mundo\nnuevo ")).toBe(3);
    expect(contarPalabras("   ")).toBe(0);
  });
});

describe("problemasExtension", () => {
  it("RN-63: una pieza de texto dentro de sus rangos no tiene avisos", () => {
    expect(problemasExtension(base)).toEqual([]);
  });

  it("RN-63: avisa el gancho de más de 140 caracteres y el cuerpo fuera de rango", () => {
    const r = problemasExtension({ ...base, gancho: "a".repeat(141), cuerpo: palabras(100) });
    expect(r).toEqual([
      { campo: "gancho", mensaje: "El gancho tiene 141 caracteres; el máximo es 140." },
      { campo: "cuerpo", mensaje: "El cuerpo tiene 100 palabras; debe tener de 150 a 300." },
    ]);
  });

  it("RN-63: hashtags de 3 a 5 en redes, y ninguno en blog, correo ni página", () => {
    expect(campos({ ...base, hashtags: [] })).toEqual([]);
    expect(campos({ ...base, hashtags: ["#uno", "#dos"] })).toEqual(["hashtags"]);
    const correo = {
      ...base,
      cuerpo: palabras(150),
      formato: { tipo: "CORREO" as const, asunto: "Hola", preencabezado: "a".repeat(60) },
    };
    expect(campos(correo)).toEqual(["hashtags"]);
  });

  it("RN-63: IMAGEN revisa titular, apoyo, descripción visual y cuerpo", () => {
    const bien = {
      ...base,
      cuerpo: palabras(100),
      formato: {
        tipo: "IMAGEN" as const,
        titular: "El café que no espera",
        apoyo: "Tostado cada martes, a dos cuadras de tu casa",
        descripcionVisual: "Una taza humeante sobre una barra de madera. Luz de mañana, plano cercano y estilo cálido.",
      },
    };
    expect(problemasExtension(bien)).toEqual([]);
    const mal = {
      ...bien,
      cuerpo: palabras(200),
      formato: {
        ...bien.formato,
        titular: palabras(9),
        apoyo: palabras(16),
        descripcionVisual: `${palabras(41)}.`,
      },
    };
    expect(campos(mal)).toEqual(["cuerpo", "titular", "apoyo", "descripcionVisual", "descripcionVisual"]);
  });

  it("RN-63: CARRUSEL pide de 5 a 10 diapositivas de hasta 25 palabras", () => {
    const pieza = (diapositivas: string[]) => ({
      ...base,
      cuerpo: palabras(50),
      formato: { tipo: "CARRUSEL" as const, diapositivas },
    });
    expect(problemasExtension(pieza(Array(5).fill("Una idea")))).toEqual([]);
    expect(problemasExtension(pieza(Array(4).fill("Una idea")))).toEqual([
      { campo: "diapositivas", mensaje: "Tiene 4 diapositivas; debe tener de 5 a 10." },
    ]);
    expect(problemasExtension(pieza([palabras(26), ...Array(4).fill("Una idea")]))).toEqual([
      { campo: "diapositivas", mensaje: "La diapositiva 1 tiene 26 palabras; el máximo es 25." },
    ]);
  });

  it("RN-63: VIDEO revisa duración, lo que se ve y lo que se dice", () => {
    const video = (duracionSegundos: number, seVe: string, seDice: string) => ({
      ...base,
      cuerpo: palabras(50),
      formato: { tipo: "VIDEO" as const, duracionSegundos, escenas: [{ seVe, seDice }] },
    });
    expect(problemasExtension(video(30, "La fila larga en la mañana", palabras(75)))).toEqual([]);
    expect(problemasExtension(video(70, palabras(13), palabras(200)))).toEqual([
      { campo: "duracionSegundos", mensaje: "El video dura 70 segundos; debe durar de 20 a 60." },
      { campo: "escenas", mensaje: "En la escena 1, lo que se ve tiene 13 palabras; el máximo es 12." },
      { campo: "escenas", mensaje: "Lo que se dice tiene 200 palabras; en 70 segundos caben unas 175." },
    ]);
  });

  it("RN-63: CORREO revisa asunto y preencabezado en caracteres", () => {
    const correo = (asunto: string, preencabezado: string) => ({
      ...base,
      hashtags: [],
      cuerpo: palabras(150),
      formato: { tipo: "CORREO" as const, asunto, preencabezado },
    });
    expect(problemasExtension(correo("Tu café, cada martes", "a".repeat(40)))).toEqual([]);
    expect(campos(correo("a".repeat(51), "a".repeat(39)))).toEqual(["asunto", "preencabezado"]);
  });

  it("RN-63: BLOG pide un borrador de 700 a 900 palabras con sus 4 subtítulos", () => {
    const subtitulos = ["Por qué pasa", "Qué revisar", "Cuándo pedir ayuda", "Cómo elegir"];
    const cuerpo = [palabras(100), ...subtitulos.flatMap((s) => [s, palabras(150)]), palabras(80)].join("\n\n");
    const blog = (c: string, subs = subtitulos) => ({
      ...base,
      hashtags: [],
      cuerpo: c,
      formato: {
        tipo: "BLOG" as const,
        titulo: "Por qué tu café sabe a quemado",
        metaDescripcion: "Cinco señales de que tu café está sobretostado y qué hacer.",
        palabrasClave: ["café quemado"],
        subtitulos: subs,
      },
    });
    expect(problemasExtension(blog(cuerpo))).toEqual([]);
    expect(problemasExtension(blog(palabras(300), subtitulos.slice(0, 3)))).toEqual([
      { campo: "cuerpo", mensaje: "El cuerpo tiene 300 palabras; debe tener de 700 a 900." },
      { campo: "subtitulos", mensaje: "Tiene 3 subtítulos; debe tener 4." },
      { campo: "subtitulos", mensaje: "El subtítulo «Por qué pasa» no aparece en su propia línea del cuerpo." },
      { campo: "subtitulos", mensaje: "El subtítulo «Qué revisar» no aparece en su propia línea del cuerpo." },
      { campo: "subtitulos", mensaje: "El subtítulo «Cuándo pedir ayuda» no aparece en su propia línea del cuerpo." },
    ]);
  });

  it("RN-63: PAGINA pide de 3 a 5 secciones de 40 a 120 palabras", () => {
    const secciones = ["Cómo trabajamos", "Qué incluye", "Cuánto cuesta"];
    const pagina = (textos: number[]) => ({
      ...base,
      hashtags: [],
      cuerpo: secciones.map((s, i) => `## ${s}\n${palabras(textos[i])}`).join("\n\n"),
      formato: { tipo: "PAGINA" as const, titular: "Café recién tostado", subtitulo: "Para tu oficina", secciones },
    });
    expect(problemasExtension(pagina([50, 60, 70]))).toEqual([]);
    expect(problemasExtension(pagina([30, 60, 130]))).toEqual([
      { campo: "secciones", mensaje: "La sección «Cómo trabajamos» tiene 30 palabras; debe tener de 40 a 120." },
      { campo: "secciones", mensaje: "La sección «Cuánto cuesta» tiene 130 palabras; debe tener de 40 a 120." },
    ]);
  });
});

describe("seccionesDelCuerpo", () => {
  it("RN-63: reparte el cuerpo por títulos en su propia línea, aunque lleven # o negrita", () => {
    const cuerpo = "Intro.\n## Uno\nTexto uno.\n**Dos:**\nTexto dos.";
    expect(seccionesDelCuerpo(cuerpo, ["Uno", "Dos", "Tres"])).toEqual([
      { titulo: "Uno", texto: "Texto uno.", encontrada: true },
      { titulo: "Dos", texto: "Texto dos.", encontrada: true },
      { titulo: "Tres", texto: "", encontrada: false },
    ]);
  });
});

describe("partesDelCuerpo", () => {
  it("RN-51: separa la introducción y cada título con su texto", () => {
    expect(partesDelCuerpo("Intro.\n\n## Uno\nTexto uno.\n\nDos\nTexto dos.\n\nCierre.", ["Uno", "Dos"])).toEqual([
      { titulo: null, texto: "Intro." },
      { titulo: "Uno", texto: "Texto uno." },
      { titulo: "Dos", texto: "Texto dos.\n\nCierre." },
    ]);
  });

  it("RN-51: sin títulos, todo el cuerpo es una sola parte", () => {
    expect(partesDelCuerpo("Solo texto.", [])).toEqual([{ titulo: null, texto: "Solo texto." }]);
  });
});

describe("lineasDelCuerpo", () => {
  it("RN-61: devuelve el cuerpo tal cual, línea por línea, y marca los títulos aunque lleven # o dos puntos", () => {
    expect(lineasDelCuerpo("Intro\n## Por qué falla:\nTexto\n\nCierre", ["Por qué falla"])).toEqual([
      { texto: "Intro", esTitulo: false },
      { texto: "## Por qué falla:", esTitulo: true },
      { texto: "Texto", esTitulo: false },
      { texto: "", esTitulo: false },
      { texto: "Cierre", esTitulo: false },
    ]);
  });

  it("RN-61: sin títulos, ninguna línea se resalta (ni las vacías)", () => {
    expect(lineasDelCuerpo("Uno\n\nDos", []).some((l) => l.esTitulo)).toBe(false);
    expect(lineasDelCuerpo("Uno\n\nDos", [""]).some((l) => l.esTitulo)).toBe(false);
  });
});
