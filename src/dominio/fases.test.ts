import { describe, expect, it } from "vitest";
import {
  entrevistaCompleta,
  faseActual,
  fasesSostac,
  numeroFase,
  puedeContinuar,
  siguienteFase,
} from "./fases";

describe("fasesSostac", () => {
  it("RN-10: son las 6 fases de SOSTAC en orden, sin la ronda de huecos", () => {
    expect(fasesSostac).toEqual(["SITUACION", "OBJETIVOS", "ESTRATEGIA", "TACTICA", "ACCION", "CONTROL"]);
  });
});

describe("faseActual", () => {
  it("RN-25: sin mensajes, la entrevista empieza en Situación", () => {
    expect(faseActual([])).toBe("SITUACION");
  });

  it("RN-25: es la última fase, en orden SOSTAC, que ya tiene mensajes", () => {
    expect(faseActual(["SITUACION", "TACTICA", "OBJETIVOS"])).toBe("TACTICA");
  });

  it("RN-10: ignora la ronda de huecos", () => {
    expect(faseActual(["SITUACION", "REPASO"])).toBe("SITUACION");
  });
});

describe("siguienteFase y numeroFase", () => {
  it("RN-25: la siguiente de Situación es Objetivos", () => {
    expect(siguienteFase("SITUACION")).toBe("OBJETIVOS");
  });

  it("RN-25: Control no tiene fase siguiente", () => {
    expect(siguienteFase("CONTROL")).toBeNull();
  });

  it("RN-25: el avance va de 1 a 6", () => {
    expect(numeroFase("SITUACION")).toBe(1);
    expect(numeroFase("CONTROL")).toBe(6);
  });
});

describe("puedeContinuar", () => {
  it("RN-25: con el propósito confirmado se puede pasar a la siguiente fase", () => {
    expect(puedeContinuar({ fase: "SITUACION", estadoProposito: "CONFIRMADO" })).toBe(true);
  });

  it("RN-25: no se continúa sin confirmar el propósito (no se saltan fases)", () => {
    expect(puedeContinuar({ fase: "SITUACION", estadoProposito: "BORRADOR" })).toBe(false);
    expect(puedeContinuar({ fase: "SITUACION", estadoProposito: null })).toBe(false);
  });

  it("RN-25: después de Control no hay a dónde continuar", () => {
    expect(puedeContinuar({ fase: "CONTROL", estadoProposito: "CONFIRMADO" })).toBe(false);
  });
});

describe("entrevistaCompleta", () => {
  it("RN-25: la entrevista está completa al confirmar Control", () => {
    expect(entrevistaCompleta({ fase: "CONTROL", estadoProposito: "CONFIRMADO" })).toBe(true);
  });

  it("RN-25: Control en borrador todavía no completa la entrevista", () => {
    expect(entrevistaCompleta({ fase: "CONTROL", estadoProposito: "BORRADOR" })).toBe(false);
  });

  it("RN-25: confirmar otra fase no completa la entrevista", () => {
    expect(entrevistaCompleta({ fase: "ACCION", estadoProposito: "CONFIRMADO" })).toBe(false);
  });
});
