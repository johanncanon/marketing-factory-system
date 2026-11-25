import { describe, expect, it } from "vitest";
import { validarEntorno } from "./entorno";

const completa = {
  DATABASE_URL: "postgresql://mfs:clave@127.0.0.1:5432/mfs?schema=public",
  NODE_ENV: "test",
};

describe("validarEntorno", () => {
  it("RT-04: acepta una configuración completa", () => {
    expect(validarEntorno(completa)).toEqual(completa);
  });

  it("RT-04: rechaza una configuración sin DATABASE_URL y nombra la variable", () => {
    expect(() => validarEntorno({ NODE_ENV: "test" })).toThrow(/DATABASE_URL/);
  });

  it("RT-04: rechaza una DATABASE_URL vacía", () => {
    expect(() => validarEntorno({ DATABASE_URL: "" })).toThrow(/DATABASE_URL/);
  });

  it("RT-04: rechaza una DATABASE_URL que no es de PostgreSQL", () => {
    expect(() =>
      validarEntorno({ DATABASE_URL: "mysql://u:c@127.0.0.1:3306/mfs" }),
    ).toThrow(/postgresql/);
  });

  it("RT-04: usa development si NODE_ENV no viene", () => {
    expect(validarEntorno({ DATABASE_URL: completa.DATABASE_URL }).NODE_ENV).toBe(
      "development",
    );
  });
});
