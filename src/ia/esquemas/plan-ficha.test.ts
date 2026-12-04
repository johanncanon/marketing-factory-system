import { describe, expect, it } from "vitest";
import { esquemaFicha } from "./plan-ficha";

// RN-42 y RN-64: la ficha trae de 4 a 8 dolores de los clientes, como lista
// simple: hipótesis coherentes que parten de lo que dijo el dueño.
const secciones = { situacion: [], objetivos: [], estrategia: [], tactica: [], accion: [], control: [] };
const ficha = (dolores: unknown) => ({
  secciones,
  supuestos: [],
  pendientes: [],
  pilares: ["Procesos"],
  canales: ["LinkedIn"],
  formatos: ["Carrusel"],
  dolores,
});
const varios = (n: number) => Array.from({ length: n }, (_, i) => `Dolor ${i + 1}`);

describe("esquemaFicha", () => {
  it("RN-64: acepta de 4 a 8 dolores", () => {
    expect(esquemaFicha.safeParse(ficha(varios(4))).success).toBe(true);
    expect(esquemaFicha.safeParse(ficha(varios(8))).success).toBe(true);
  });

  it("RN-64: rechaza menos de 4 o más de 8 dolores", () => {
    expect(esquemaFicha.safeParse(ficha(varios(3))).success).toBe(false);
    expect(esquemaFicha.safeParse(ficha(varios(9))).success).toBe(false);
  });

  it("RN-64: los dolores con fuente y cita de antes ya no se leen", () => {
    const conFuente = varios(4).map((texto) => ({ texto, fuente: "DUENO", cita: "x" }));
    expect(esquemaFicha.safeParse(ficha(conFuente)).success).toBe(false);
  });
});
