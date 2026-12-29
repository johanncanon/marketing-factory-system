import { describe, expect, it } from "vitest";
import { fichaComoTexto } from "./plan-comun";

const ficha = {
  secciones: {
    situacion: ["Cafetería de barrio"],
    objetivos: ["Vender más"],
    estrategia: ["El tono es *cercano* y _claro_"],
    tactica: ["Instagram"],
    accion: ["Enero"],
    control: ["Mensual"],
  },
  supuestos: ["*Supuesto* marcado"],
  pendientes: [],
  pilares: ["*Café* de origen"],
  canales: ["Instagram"],
  formatos: ["Reel"],
  dolores: ["No hay *enchufes*", "El wifi se cae", "Mucho ruido", "Mesas ocupadas"],
};

describe("fichaComoTexto", () => {
  it("RN-44: las viñetas llegan a la IA sin las marcas de negrita y cursiva", () => {
    const texto = fichaComoTexto(ficha);
    expect(texto).toContain("- El tono es cercano y claro");
    expect(texto).toContain("- Supuesto marcado");
    expect(texto).not.toContain("*cercano*");
    expect(texto).not.toContain("_claro_");
    expect(texto).not.toContain("*Supuesto*");
  });

  it("RN-44: de un pilar con título en negrita llega su nombre, y su descripción va aparte", () => {
    const texto = fichaComoTexto({ ...ficha, pilares: ["*Respaldo jurídico:*\nHablar de tutelas."] });
    expect(texto).toContain("Pilares:\n- Respaldo jurídico\n");
    expect(texto).toContain("Qué abarca cada pilar:\n- «Respaldo jurídico»: Hablar de tutelas.");
  });

  it("RN-44 y RN-64: los pilares llegan sin marcas; los dolores, tal cual", () => {
    const texto = fichaComoTexto(ficha);
    expect(texto).toContain("- Café de origen");
    expect(texto).not.toContain("*Café*");
    expect(texto).toContain("- No hay *enchufes*");
  });
});
