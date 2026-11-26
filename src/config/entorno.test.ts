import { describe, expect, it } from "vitest";
import { validarEntorno } from "./entorno";

const completa = {
  DATABASE_URL: "postgresql://mfs:clave@127.0.0.1:5432/mfs?schema=public",
  ANTHROPIC_API_KEY: "llave-de-prueba",
  TOPE_USD_POR_PROYECTO: "5",
  NODE_ENV: "test",
};

// Copia de la configuración completa sin una variable.
function sin(clave: keyof typeof completa): Record<string, string> {
  const copia: Record<string, string> = { ...completa };
  delete copia[clave];
  return copia;
}

describe("validarEntorno", () => {
  it("RT-04: acepta una configuración completa", () => {
    expect(validarEntorno(completa)).toEqual({ ...completa, TOPE_USD_POR_PROYECTO: 5 });
  });

  it("RT-04: rechaza una configuración sin DATABASE_URL y nombra la variable", () => {
    expect(() => validarEntorno(sin("DATABASE_URL"))).toThrow(/DATABASE_URL/);
  });

  it("RT-04: rechaza una DATABASE_URL vacía", () => {
    expect(() => validarEntorno({ ...completa, DATABASE_URL: "" })).toThrow(/DATABASE_URL/);
  });

  it("RT-04: rechaza una DATABASE_URL que no es de PostgreSQL", () => {
    expect(() =>
      validarEntorno({ ...completa, DATABASE_URL: "mysql://u:c@127.0.0.1:3306/mfs" }),
    ).toThrow(/postgresql/);
  });

  it("RT-04: usa development si NODE_ENV no viene", () => {
    expect(validarEntorno(sin("NODE_ENV")).NODE_ENV).toBe("development");
  });

  it("RT-04: rechaza una configuración sin ANTHROPIC_API_KEY y nombra la variable", () => {
    expect(() => validarEntorno(sin("ANTHROPIC_API_KEY"))).toThrow(/ANTHROPIC_API_KEY/);
  });

  it("RN-71: el tope es de 5 USD por defecto", () => {
    expect(validarEntorno(sin("TOPE_USD_POR_PROYECTO")).TOPE_USD_POR_PROYECTO).toBe(5);
  });

  it("RN-71: acepta un tope mínimo con decimales", () => {
    expect(
      validarEntorno({ ...completa, TOPE_USD_POR_PROYECTO: "0.000001" }).TOPE_USD_POR_PROYECTO,
    ).toBe(0.000001);
  });

  it("RN-71: rechaza un tope que no es un número positivo", () => {
    expect(() => validarEntorno({ ...completa, TOPE_USD_POR_PROYECTO: "cinco" })).toThrow(
      /TOPE_USD_POR_PROYECTO/,
    );
    expect(() => validarEntorno({ ...completa, TOPE_USD_POR_PROYECTO: "0" })).toThrow(
      /TOPE_USD_POR_PROYECTO/,
    );
  });
});
