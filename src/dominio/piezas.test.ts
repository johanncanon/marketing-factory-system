import { describe, expect, it } from "vitest";
import {
  combinacionesMuestra,
  filasPorRedactar,
  frasesProhibidasEnPiezas,
  mesDeSemana,
  mesesDelPlan,
  problemasVozTonoMarca,
  puedeRedactar,
  validarLote,
  validarMuestra,
} from "./piezas";

// RN-66: cada fila trae su índice fijo; aquí, su posición en la lista.
const conIndices = <T extends object>(filas: T[]) => filas.map((f, indice) => ({ ...f, indice }));
const fila = (semana: number, canal: string, formato: string) => ({ semana, canal, formato });

describe("combinacionesMuestra", () => {
  it("RN-49: da la primera fila de cada combinación de canal y formato", () => {
    const filas = [
      fila(1, "Instagram", "Carrusel"),
      fila(1, "Instagram", "Reel"),
      fila(2, "instagram ", "carrusel"),
      fila(2, "LinkedIn", "Carrusel"),
    ];
    expect(combinacionesMuestra(conIndices(filas))).toEqual([0, 1, 3]);
  });

  it("RN-49: un esqueleto con una sola combinación da una sola fila", () => {
    expect(combinacionesMuestra(conIndices([fila(1, "Blog", "Blog"), fila(2, "Blog", "Blog")]))).toEqual([0]);
  });

  it("RN-49: sin filas no hay combinaciones", () => {
    expect(combinacionesMuestra([])).toEqual([]);
  });
});

describe("validarMuestra", () => {
  it("RN-49: es válida con una pieza por combinación", () => {
    expect(validarMuestra([3, 0, 1], [0, 1, 3])).toEqual([]);
  });

  it("RN-49: rechaza combinaciones faltantes, repetidas o filas que no son de la muestra", () => {
    expect(validarMuestra([0, 0, 2], [0, 1])).toEqual([
      "Falta la pieza de la fila 2.",
      "La fila 1 está repetida.",
      "La fila 3 no es de la muestra.",
    ]);
  });
});

describe("meses del plan", () => {
  it("RN-50: cada mes son 4 semanas del plan", () => {
    expect([1, 4, 5, 8, 9].map(mesDeSemana)).toEqual([1, 1, 2, 2, 3]);
  });

  it("RN-50: el último mes puede quedar más corto", () => {
    expect(mesesDelPlan(26)).toBe(7);
    expect(mesesDelPlan(52)).toBe(13);
    expect(mesesDelPlan(4)).toBe(1);
  });
});

describe("filasPorRedactar", () => {
  const filas = conIndices([fila(1, "A", "B"), fila(2, "A", "B"), fila(5, "A", "B"), fila(4, "A", "B")]);

  it("RN-66: usa el índice fijo de cada fila, aunque no sean seguidos", () => {
    const sueltas = [
      { ...fila(1, "A", "B"), indice: 0 },
      { ...fila(4, "A", "B"), indice: 11 },
      { ...fila(5, "A", "B"), indice: 14 },
    ];
    expect(filasPorRedactar(sueltas, 1, [{ indiceFila: 0, estado: "REDACTADA" }])).toEqual([11]);
    expect(combinacionesMuestra(sueltas)).toEqual([0]);
  });

  it("RN-50: da las filas del mes que no tienen pieza", () => {
    expect(filasPorRedactar(filas, 1, [])).toEqual([0, 1, 3]);
    expect(filasPorRedactar(filas, 2, [])).toEqual([2]);
  });

  it("RN-43: una pieza desactualizada se vuelve a redactar", () => {
    const piezas = [
      { indiceFila: 0, estado: "REDACTADA" as const },
      { indiceFila: 1, estado: "DESACTUALIZADA" as const },
    ];
    expect(filasPorRedactar(filas, 1, piezas)).toEqual([1, 3]);
  });

  it("RN-50: un mes ya redactado no tiene filas pendientes", () => {
    const piezas = [0, 1, 3].map((i) => ({ indiceFila: i, estado: "REDACTADA" as const }));
    expect(filasPorRedactar(filas, 1, piezas)).toEqual([]);
    expect(filasPorRedactar(filas, 9, [])).toEqual([]);
  });
});

describe("puedeRedactar", () => {
  it("RN-49: se redacta con el esqueleto y la muestra aprobados", () => {
    expect(puedeRedactar({ ESQUELETO: "APROBADA", MUESTRA: "APROBADA" })).toBe(true);
  });

  it("RN-49: no se redacta sin la muestra aprobada", () => {
    expect(puedeRedactar({ ESQUELETO: "APROBADA", MUESTRA: "BORRADOR" })).toBe(false);
    expect(puedeRedactar({ ESQUELETO: "APROBADA" })).toBe(false);
  });

  it("RN-43: no se redacta con el esqueleto desactualizado", () => {
    expect(puedeRedactar({ ESQUELETO: "DESACTUALIZADA", MUESTRA: "APROBADA" })).toBe(false);
  });
});

describe("validarLote", () => {
  const claves = ["estrategia.tonoMarca", "situacion.productos"];

  it("RN-50 y RN-54: es válido con una pieza por fila pedida y origen del paquete", () => {
    const piezas = [
      { indiceFila: 4, origen: ["estrategia.tonoMarca"] },
      { indiceFila: 3, origen: ["situacion.productos", "estrategia.tonoMarca"] },
    ];
    expect(validarLote(piezas, [3, 4], claves)).toEqual([]);
  });

  it("RN-50: rechaza filas faltantes, repetidas o no pedidas", () => {
    const piezas = [
      { indiceFila: 3, origen: ["estrategia.tonoMarca"] },
      { indiceFila: 3, origen: ["estrategia.tonoMarca"] },
      { indiceFila: 9, origen: ["estrategia.tonoMarca"] },
    ];
    expect(validarLote(piezas, [3, 4], claves)).toEqual([
      "Falta la pieza de la fila 5.",
      "La fila 4 está repetida.",
      "La fila 10 no se pidió en este lote.",
    ]);
  });

  it("RN-54: rechaza una pieza sin origen o con claves que no están en el paquete", () => {
    const piezas = [
      { indiceFila: 3, origen: [] },
      { indiceFila: 4, origen: ["objetivos.meta"] },
    ];
    expect(validarLote(piezas, [3, 4], claves)).toEqual([
      "La pieza de la fila 4 no indica de qué dato viene.",
      "La pieza de la fila 5 cita un dato que no está en el paquete: objetivos.meta.",
    ]);
  });
});

// Voz y tono de marca mínima y válida para las pruebas de RN-49 y RN-55.
const conOrigen = (texto: string, origen = ["estrategia.tonoMarca"]) => ({ texto, origen });
const eje = { posicion: 2, explicacion: "Habla claro", origen: ["estrategia.tonoMarca"] };
const voz = (cambios: Record<string, unknown> = {}) => ({
  personalidad: [
    { es: "Experta", noEs: "Académica", origen: ["ficha"] },
    { es: "Cercana", noEs: "Confianzuda", origen: ["estrategia.tratoMarca"] },
    { es: "Sobria", noEs: "Fría", origen: ["estrategia.tonoMarca"] },
  ],
  ejesTono: { formalCasual: eje, serioDivertido: eje, respetuosoIrreverente: eje, sobrioEntusiasta: eje },
  personaGramatical: { valor: "NOSOTROS", origen: ["ficha"] },
  ritmo: conOrigen("Frases cortas"),
  tecnicismos: conOrigen("Se explican con un ejemplo"),
  metaforas: conOrigen("Sin dato", []),
  posturas: [conOrigen("sin dato.", [])],
  premium: conOrigen("Que funcione el primer día", ["estrategia.propuestaValor"]),
  ajustePorPersona: [{ persona: "El dueño que crece", ajuste: "Más técnico", origen: ["ficha"] }],
  ...cambios,
});
const CLAVES = ["estrategia.tonoMarca", "estrategia.tratoMarca", "estrategia.propuestaValor", "ficha"];
const PERSONAS = ["El dueño que crece"];

describe("problemasVozTonoMarca", () => {
  it("RN-49: una guía con su origen en cada campo no tiene problemas", () => {
    expect(problemasVozTonoMarca(voz(), CLAVES, PERSONAS)).toEqual([]);
  });

  it('RN-49: un campo que dice "sin dato" puede ir sin origen', () => {
    const g = voz({ ritmo: conOrigen("Sin dato", []) });
    expect(problemasVozTonoMarca(g, CLAVES, PERSONAS)).toEqual([]);
  });

  it("RN-49: rechaza un campo con dato pero sin origen, o con un origen que no existe", () => {
    const g = voz({ ritmo: conOrigen("Frases cortas", []), premium: conOrigen("Rápido", ["objetivos.meta"]) });
    expect(problemasVozTonoMarca(g, CLAVES, PERSONAS)).toEqual([
      "La voz y tono de marca no dice de qué dato sale: ritmo.",
      "La voz y tono de marca cita un dato que no existe en premium: objetivos.meta.",
    ]);
  });

  it("RN-55: pide un ajuste por cada persona, sin repetidas ni ajenas", () => {
    const ajuste = (persona: string) => ({ persona, ajuste: "x", origen: ["ficha"] });
    const g = voz({ ajustePorPersona: [ajuste("el dueño que crece "), ajuste("El dueño que crece"), ajuste("Laura")] });
    expect(problemasVozTonoMarca(g, CLAVES, [...PERSONAS, "La gerente"])).toEqual([
      "La voz y tono de marca repite el ajuste de la persona «El dueño que crece».",
      "La voz y tono de marca no trae el ajuste de la persona «La gerente».",
      "La voz y tono de marca trae un ajuste para una persona que no existe: «Laura».",
    ]);
  });
});

describe("frasesProhibidasEnPiezas", () => {
  const pieza = (filaNumero: number, cuerpo: string, formato: object = { tipo: "TEXTO" }) => ({
    fila: filaNumero,
    ideaCentral: "Idea",
    gancho: "Gancho",
    cuerpo,
    cta: "Escríbanos",
    hashtags: [],
    formato,
  });

  it("RN-49: sin frases prohibidas no hay problemas", () => {
    expect(frasesProhibidasEnPiezas([pieza(1, "Un texto limpio")], ["Se lo explico sencillo"])).toEqual([]);
  });

  it("RN-49: encuentra la frase sin importar mayúsculas, tildes, comillas ni puntuación", () => {
    const piezas = [
      pieza(1, "Hoy SE LO EXPLICÓ sencillo, ¡de verdad!"),
      pieza(3, "Texto", { tipo: "CARRUSEL", diapositivas: ["Somos líderes del sector."] }),
    ];
    expect(frasesProhibidasEnPiezas(piezas, ["«Se lo explico sencillo»", "líderes del sector", ""])).toEqual([
      "La pieza de la fila 1 usa la frase prohibida «Se lo explico sencillo».",
      "La pieza de la fila 3 usa la frase prohibida «líderes del sector».",
    ]);
  });

  it("RN-49: no confunde una palabra prohibida con otra que la contiene", () => {
    expect(frasesProhibidasEnPiezas([pieza(2, "Hablemos de liderazgo")], ["líder"])).toEqual([]);
  });
});
