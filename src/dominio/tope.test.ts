import { describe, expect, it } from "vitest";
import { puedeGastar } from "./tope";

describe("puedeGastar", () => {
  it("RN-71: permite la llamada cuando lo gastado más lo estimado queda bajo el tope", () => {
    expect(puedeGastar(1_000_000, 50_000, 5_000_000)).toBe(true);
  });

  it("RN-71: permite la llamada cuando la suma iguala exactamente el tope", () => {
    expect(puedeGastar(4_950_000, 50_000, 5_000_000)).toBe(true);
  });

  it("RN-71: bloquea la llamada cuando la suma pasa el tope", () => {
    expect(puedeGastar(4_950_001, 50_000, 5_000_000)).toBe(false);
  });

  it("RN-71: bloquea con un tope mínimo aunque no se haya gastado nada", () => {
    expect(puedeGastar(0, 2, 1)).toBe(false);
  });
});
