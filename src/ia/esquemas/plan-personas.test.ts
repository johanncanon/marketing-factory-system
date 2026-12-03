import { describe, expect, it } from "vitest";
import { esquemaPersonas } from "./plan-personas";

// RN-57 y RN-58: cada buyer persona es un grupo de compradores con su
// decisión de compra; lo que la ficha no respalda dice "sin dato".
const persona = {
  nombre: "Minipymes con sistema heredado",
  perfil: "Pequeñas empresas que operan con un sistema viejo y sin equipo técnico propio.",
  disparador: "Cuando el sistema les impide cambiar un proceso que el negocio necesita.",
  necesidades: ["Entender qué implica modernizar su sistema"],
  dolores: ["Cada cambio cuesta y tarda"],
  objeciones: ["¿Y si se rompe lo que hoy funciona?"],
  criteriosDecision: ["Que les expliquen el alcance antes del precio"],
  canales: ["LinkedIn"],
  tono: "Cálido y sin jerga técnica.",
};

describe("esquemaPersonas", () => {
  it("RN-57: acepta una buyer persona con su decisión de compra completa", () => {
    expect(esquemaPersonas.safeParse({ personas: [persona] }).success).toBe(true);
  });

  it('RN-57: acepta "sin dato" en el disparador y en los criterios de decisión', () => {
    const sinDato = { ...persona, disparador: "sin dato", criteriosDecision: ["sin dato"] };
    expect(esquemaPersonas.safeParse({ personas: [sinDato] }).success).toBe(true);
  });

  it("RN-57: rechaza una buyer persona sin disparador o sin criterios de decisión", () => {
    const sinDisparador = { ...persona, disparador: undefined };
    const sinCriterios = { ...persona, criteriosDecision: undefined };
    expect(esquemaPersonas.safeParse({ personas: [sinDisparador] }).success).toBe(false);
    expect(esquemaPersonas.safeParse({ personas: [sinCriterios] }).success).toBe(false);
  });

  it("RN-57: una buyer persona guardada con la descripción antigua ya no se lee", () => {
    const { perfil, ...resto } = persona;
    expect(esquemaPersonas.safeParse({ personas: [{ ...resto, descripcion: perfil }] }).success).toBe(false);
  });

  it("RN-57: van entre 1 y 3 buyer personas", () => {
    expect(esquemaPersonas.safeParse({ personas: [] }).success).toBe(false);
    expect(esquemaPersonas.safeParse({ personas: [persona, persona, persona] }).success).toBe(true);
    expect(esquemaPersonas.safeParse({ personas: [persona, persona, persona, persona] }).success).toBe(false);
  });
});
