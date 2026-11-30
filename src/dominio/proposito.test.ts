import { describe, expect, it } from "vitest";
import { catalogo } from "@/src/config/catalogo";
import type { EstadoClave } from "./entrevista";
import {
  clavesSinResolver,
  clavesSupuestas,
  puedeEditarProposito,
  puedeRedactarProposito,
} from "./proposito";

const obligatorias = catalogo.filter((c) => c.fase === "SITUACION" && c.obligatoria).map((c) => c.clave);
const opcional = catalogo.find((c) => c.fase === "SITUACION" && !c.obligatoria)?.clave;

function estados(cambios: Record<string, EstadoClave> = {}): Record<string, EstadoClave> {
  const base: Record<string, EstadoClave> = Object.fromEntries(
    catalogo.filter((c) => c.fase === "SITUACION").map((c) => [c.clave, "RESUELTA" as const]),
  );
  return { ...base, ...cambios };
}

describe("clavesSinResolver", () => {
  it("RN-17: nombra las obligatorias desconocidas, agotadas o pendientes, en el orden del catálogo", () => {
    const [a, b, c] = obligatorias;
    const r = clavesSinResolver(catalogo, "SITUACION", estados({ [c]: "PENDIENTE", [a]: "DESCONOCIDA", [b]: "AGOTADA" }));
    expect(r).toEqual([a, b, c]);
  });

  it("RN-17: si todo quedó resuelto, no hay nada pendiente", () => {
    expect(clavesSinResolver(catalogo, "SITUACION", estados())).toEqual([]);
  });

  it("RN-17: ignora las claves no obligatorias y las de otras fases", () => {
    const cambios: Record<string, EstadoClave> = {};
    if (opcional) cambios[opcional] = "PENDIENTE";
    cambios["otra.clave"] = "PENDIENTE";
    expect(clavesSinResolver(catalogo, "SITUACION", estados(cambios))).toEqual([]);
  });
});

describe("clavesSupuestas", () => {
  it("RN-12: nombra las obligatorias que quedaron como supuesto, y no van en Pendiente", () => {
    const [a, b] = obligatorias;
    const e = estados({ [a]: "SUPUESTA", [b]: "DESCONOCIDA" });
    expect(clavesSupuestas(catalogo, "SITUACION", e)).toEqual([a]);
    expect(clavesSinResolver(catalogo, "SITUACION", e)).toEqual([b]);
  });

  it("RN-12: sin supuestos, la lista está vacía", () => {
    expect(clavesSupuestas(catalogo, "SITUACION", estados())).toEqual([]);
  });

  it("RN-12: ignora las claves no obligatorias y las de otras fases", () => {
    const cambios: Record<string, EstadoClave> = { "estrategia.tonoMarca": "SUPUESTA" };
    if (opcional) cambios[opcional] = "SUPUESTA";
    expect(clavesSupuestas(catalogo, "SITUACION", estados(cambios))).toEqual([]);
  });
});

describe("puedeRedactarProposito", () => {
  it("RN-17: redacta cuando la fase cerró y no hay propósito o es un borrador", () => {
    expect(puedeRedactarProposito({ faseCerrada: true, estadoActual: null })).toBe(true);
    expect(puedeRedactarProposito({ faseCerrada: true, estadoActual: "BORRADOR" })).toBe(true);
  });

  it("RN-17: no redacta mientras la fase siga abierta", () => {
    expect(puedeRedactarProposito({ faseCerrada: false, estadoActual: null })).toBe(false);
  });

  it("RN-17: no redacta sobre un propósito confirmado", () => {
    expect(puedeRedactarProposito({ faseCerrada: true, estadoActual: "CONFIRMADO" })).toBe(false);
  });
});

describe("puedeEditarProposito", () => {
  it("RN-18: el propósito confirmado se puede editar", () => {
    expect(puedeEditarProposito("CONFIRMADO")).toBe(true);
  });

  it("RN-18: el borrador también se puede editar", () => {
    expect(puedeEditarProposito("BORRADOR")).toBe(true);
  });

  it("RN-18: no se edita un propósito que no existe", () => {
    expect(puedeEditarProposito(null)).toBe(false);
  });
});
