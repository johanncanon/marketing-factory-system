import { describe, expect, it } from "vitest";
import {
  combinacionesMuestra,
  filasPorRedactar,
  mesDeSemana,
  mesesDelPlan,
  puedeRedactar,
  validarLote,
  validarMuestra,
} from "./piezas";

const fila = (semana: number, canal: string, formato: string) => ({ semana, canal, formato });

describe("combinacionesMuestra", () => {
  it("RN-49: da la primera fila de cada combinación de canal y formato", () => {
    const filas = [
      fila(1, "Instagram", "Carrusel"),
      fila(1, "Instagram", "Reel"),
      fila(2, "instagram ", "carrusel"),
      fila(2, "LinkedIn", "Carrusel"),
    ];
    expect(combinacionesMuestra(filas)).toEqual([0, 1, 3]);
  });

  it("RN-49: un esqueleto con una sola combinación da una sola fila", () => {
    expect(combinacionesMuestra([fila(1, "Blog", "Blog"), fila(2, "Blog", "Blog")])).toEqual([0]);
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
  const filas = [fila(1, "A", "B"), fila(2, "A", "B"), fila(5, "A", "B"), fila(4, "A", "B")];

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
