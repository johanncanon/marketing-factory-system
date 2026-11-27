import { describe, expect, it } from "vitest";
import { esquemaCatalogoDatos, esquemaGuionFase } from "@/src/dominio/tipos";
import { catalogo, clavesDeFase } from "./catalogo";
import { guionSituacion } from "./guiones/situacion";

// Un guion o catálogo mal escrito debe fallar aquí, no frente al cliente.
describe("catálogo y guion de Situación", () => {
  it("RN-22: el catálogo cumple su esquema y no repite claves", () => {
    expect(esquemaCatalogoDatos.safeParse(catalogo).success).toBe(true);
    const claves = catalogo.map((c) => c.clave);
    expect(new Set(claves).size).toBe(claves.length);
  });

  it("RN-14: el guion de Situación cumple su esquema", () => {
    expect(esquemaGuionFase.safeParse(guionSituacion).success).toBe(true);
  });

  it("RN-14: cada clave con tema apunta a un tema existente del guion", () => {
    const temas = new Set(guionSituacion.temas.map((t) => t.id));
    for (const c of clavesDeFase("SITUACION")) {
      if (c.tema !== null) expect(temas, c.clave).toContain(c.tema);
    }
  });

  it("RN-16: cada tema tiene al menos una clave obligatoria", () => {
    for (const tema of guionSituacion.temas) {
      const obligatorias = clavesDeFase("SITUACION").filter(
        (c) => c.tema === tema.id && c.obligatoria,
      );
      expect(obligatorias.length, tema.id).toBeGreaterThan(0);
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

  it("RN-20: la primera pregunta apunta a una clave obligatoria del catálogo", () => {
    const clave = catalogo.find((c) => c.clave === guionSituacion.primeraPregunta.clave);
    expect(clave?.obligatoria).toBe(true);
    expect(clave?.fase).toBe("SITUACION");
  });

  it("RN-22: existe la clave observaciones para lo que no encaja", () => {
    expect(catalogo.some((c) => c.clave === "situacion.observaciones")).toBe(true);
  });
});
