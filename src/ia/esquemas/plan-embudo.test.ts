import { describe, expect, it } from "vitest";
import { esquemaQueSeBusca } from "./plan-embudo";
import { queSeBuscaEjemplo } from "./plan-embudo.ejemplo";

// RN-45: "qué se busca" va por partes: título, a quién, qué piensan, qué
// hacen y mensaje central.
describe("esquemaQueSeBusca", () => {
  it("RN-45: acepta las 5 partes", () => {
    expect(esquemaQueSeBusca.safeParse(queSeBuscaEjemplo()).success).toBe(true);
  });

  it("RN-45: un embudo guardado con qué se busca como un solo texto ya no se lee", () => {
    expect(esquemaQueSeBusca.safeParse("Que más gente lo conozca").success).toBe(false);
  });

  it("RN-45: ninguna parte puede quedar vacía", () => {
    expect(esquemaQueSeBusca.safeParse(queSeBuscaEjemplo({ mensajeCentral: "   " })).success).toBe(false);
  });
});
