import { describe, expect, it } from "vitest";
import { fasesSostac } from "@/src/dominio/fases";
import { esquemaCatalogoDatos, esquemaGuionFase } from "@/src/dominio/tipos";
import { catalogo, clavesDeFase } from "./catalogo";
import { guiones } from "./guiones";
import { jergaBase } from "./guiones/jerga";

// Un guion o catálogo mal escrito debe fallar aquí, no frente al cliente.
describe("catálogo", () => {
  it("RN-22: el catálogo cumple su esquema y no repite claves", () => {
    expect(esquemaCatalogoDatos.safeParse(catalogo).success).toBe(true);
    const claves = catalogo.map((c) => c.clave);
    expect(new Set(claves).size).toBe(claves.length);
  });

  it("RN-22: el prefijo de cada clave corresponde a su fase", () => {
    for (const c of catalogo) {
      expect(c.clave.split(".")[0].toUpperCase(), c.clave).toBe(c.fase);
    }
  });

  it("RN-20: cada condición apunta a una clave y una opción que existen", () => {
    for (const c of catalogo) {
      if (!c.condicion) continue;
      const objetivo = catalogo.find((o) => o.clave === c.condicion?.clave);
      expect(objetivo, c.clave).toBeDefined();
      expect(objetivo?.opciones, c.clave).toContain(c.condicion.distintoDe);
    }
  });

  it("RN-22: existe la clave observaciones para lo que no encaja", () => {
    expect(catalogo.some((c) => c.clave === "situacion.observaciones")).toBe(true);
  });

  it("RN-12: todas las claves de Situación son hechos", () => {
    for (const c of clavesDeFase("SITUACION")) expect(c.naturaleza, c.clave).toBe("HECHO");
  });

  it("RN-12: las otras fases tienen decisiones (no sé → supuesto)", () => {
    expect(catalogo.find((c) => c.clave === "estrategia.tonoMarca")?.naturaleza).toBe("DECISION");
    expect(catalogo.find((c) => c.clave === "tactica.presupuestoMes")?.naturaleza).toBe("DECISION");
    expect(catalogo.find((c) => c.clave === "tactica.horasSemana")?.naturaleza).toBe("HECHO");
  });
});

describe.each(fasesSostac)("guion de %s", (fase) => {
  const guion = guiones[fase];

  it("RN-14: cumple su esquema y es de su fase", () => {
    expect(esquemaGuionFase.safeParse(guion).success).toBe(true);
    expect(guion.fase).toBe(fase);
  });

  it("RN-14: cada clave con tema apunta a un tema existente del guion", () => {
    const temas = new Set(guion.temas.map((t) => t.id));
    for (const c of clavesDeFase(fase)) {
      if (c.tema !== null) expect(temas, c.clave).toContain(c.tema);
    }
  });

  it("RN-16: cada tema tiene al menos una clave obligatoria", () => {
    for (const tema of guion.temas) {
      const obligatorias = clavesDeFase(fase).filter((c) => c.tema === tema.id && c.obligatoria);
      expect(obligatorias.length, tema.id).toBeGreaterThan(0);
    }
  });

  it("RN-14: la primera pregunta apunta a una clave obligatoria de su fase", () => {
    const clave = catalogo.find((c) => c.clave === guion.primeraPregunta.clave);
    expect(clave?.obligatoria).toBe(true);
    expect(clave?.fase).toBe(fase);
  });

  it("RN-04: prohíbe al menos la jerga común", () => {
    for (const termino of jergaBase) expect(guion.jergaProhibida).toContain(termino);
  });
});

describe("jerga de Estrategia", () => {
  it("RN-04: Estrategia suma su jerga extra y las demás fases no", () => {
    const extra = ["propuesta de valor", "pilares", "público objetivo", "ROI"];
    for (const termino of extra) expect(guiones.ESTRATEGIA.jergaProhibida).toContain(termino);
    expect(guiones.TACTICA.jergaProhibida).not.toContain("pilares");
  });
});

describe("Acción y Control", () => {
  it("RN-21: son fases cortas, solo con límites reales", () => {
    expect(guiones.ACCION.maxTurnos).toBe(8);
    expect(guiones.CONTROL.maxTurnos).toBe(6);
  });
});
