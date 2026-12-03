import { describe, expect, it } from "vitest";
import { esquemaMuestra } from "./plan-pieza";
import { vozTonoMarcaEjemplo } from "./plan-pieza.ejemplo";

// RN-49: la muestra trae la voz y tono de marca y una pieza por fila pedida.
const pieza = {
  fila: 1,
  ideaCentral: "Idea",
  gancho: "Gancho",
  cuerpo: "Cuerpo",
  cta: "Escríbanos",
  hashtags: [],
  formato: { tipo: "TEXTO" as const },
};

describe("esquemaMuestra", () => {
  it("RN-49: acepta una muestra con su voz y tono de marca completa", () => {
    expect(esquemaMuestra.safeParse({ vozTonoMarca: vozTonoMarcaEjemplo(), piezas: [pieza] }).success).toBe(true);
  });

  it('RN-49: acepta campos de la voz y tono de marca que dicen "sin dato" con el origen vacío', () => {
    const vozTonoMarca = { ...vozTonoMarcaEjemplo(), ritmo: { texto: "sin dato", origen: [] } };
    expect(esquemaMuestra.safeParse({ vozTonoMarca, piezas: [pieza] }).success).toBe(true);
  });

  it("RN-49: una muestra sin voz y tono de marca ya no se lee", () => {
    expect(esquemaMuestra.safeParse({ piezas: [pieza] }).success).toBe(false);
  });

  it("RN-49: la personalidad tiene de 3 a 4 pares", () => {
    const base = vozTonoMarcaEjemplo();
    const par = base.personalidad[0];
    const con = (n: number) => ({ vozTonoMarca: { ...base, personalidad: Array(n).fill(par) }, piezas: [pieza] });
    expect(esquemaMuestra.safeParse(con(2)).success).toBe(false);
    expect(esquemaMuestra.safeParse(con(4)).success).toBe(true);
    expect(esquemaMuestra.safeParse(con(5)).success).toBe(false);
  });

  it("RN-49: la posición en cada eje de tono va de 1 a 5", () => {
    const base = vozTonoMarcaEjemplo();
    const con = (posicion: number) => ({
      vozTonoMarca: { ...base, ejesTono: { ...base.ejesTono, formalCasual: { ...base.ejesTono.formalCasual, posicion } } },
      piezas: [pieza],
    });
    expect(esquemaMuestra.safeParse(con(0)).success).toBe(false);
    expect(esquemaMuestra.safeParse(con(5)).success).toBe(true);
    expect(esquemaMuestra.safeParse(con(6)).success).toBe(false);
  });
});
