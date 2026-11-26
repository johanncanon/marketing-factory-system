import { describe, expect, it } from "vitest";
import { estimarCostoMaximoMicroUsd, estimarCostoMicroUsd } from "./precios";

const sinTokens = { entrada: 0, salida: 0, escrituraCache: 0, lecturaCache: 0 };

describe("estimarCostoMicroUsd", () => {
  it("RN-81: Sonnet cobra los 4 tipos de tokens en micro-USD", () => {
    // 1000×2 + 500×10 + 200×2.5 + 1000×0.1 = 2000 + 5000 + 500 + 100
    expect(
      estimarCostoMicroUsd("claude-sonnet-5-5", {
        entrada: 1000,
        salida: 500,
        escrituraCache: 200,
        lecturaCache: 1000,
      }),
    ).toBe(7600);
  });

  it("RN-81: Opus usa sus propios precios", () => {
    // 100×4 + 100×20 + 100×5 + 100×0.2 = 400 + 2000 + 500 + 20
    expect(
      estimarCostoMicroUsd("claude-opus-5-5", {
        entrada: 100,
        salida: 100,
        escrituraCache: 100,
        lecturaCache: 100,
      }),
    ).toBe(2920);
  });

  it("RN-81: redondea hacia arriba las fracciones de micro-USD", () => {
    // Haiku: 3 tokens de entrada × 0.1 = 0.3 micro-USD → 1
    expect(estimarCostoMicroUsd("claude-haiku-5-5", { ...sinTokens, entrada: 3 })).toBe(1);
  });

  it("RN-81: no agrega ruido de coma flotante en valores exactos", () => {
    // Haiku: 30 × 0.1 = 3 exacto (en coma flotante da 3.0000000000000004)
    expect(estimarCostoMicroUsd("claude-haiku-5-5", { ...sinTokens, entrada: 30 })).toBe(3);
  });

  it("RN-81: una llamada sin tokens cuesta 0", () => {
    expect(estimarCostoMicroUsd("claude-sonnet-5-5", sinTokens)).toBe(0);
  });

  it("RN-81: Haiku cambia de tarifa cuando el prompt pasa de 100.000 tokens", () => {
    // Justo en 100.000: tarifa normal → 100000 × 0.1
    expect(estimarCostoMicroUsd("claude-haiku-5-5", { ...sinTokens, entrada: 100_000 })).toBe(
      10_000,
    );
    // 100.000 sin caché + 1 de lectura: tarifa larga → 100000×0.5 + 1×0.05
    expect(
      estimarCostoMicroUsd("claude-haiku-5-5", {
        ...sinTokens,
        entrada: 100_000,
        lecturaCache: 1,
      }),
    ).toBe(50_001);
  });
});

describe("estimarCostoMaximoMicroUsd", () => {
  it("RN-71: cobra la entrada estimada a precio de escritura de caché y la salida completa", () => {
    // 3000 caracteres → 1000 tokens × 2.5 + 2000 × 10
    expect(estimarCostoMaximoMicroUsd("claude-sonnet-5-5", 3000, 2000)).toBe(22_500);
  });

  it("RN-71: redondea hacia arriba los tokens de entrada estimados", () => {
    // 1 carácter → 1 token × 5 + 0 de salida
    expect(estimarCostoMaximoMicroUsd("claude-opus-5-5", 1, 0)).toBe(5);
  });
});
