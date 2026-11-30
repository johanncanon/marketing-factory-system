import { describe, expect, it } from "vitest";
import { etapasActivas, validarEmbudo, type EtapaEmbudoMinima } from "./embudo";
import type { EtapaRace } from "./tipos";

const indicador = { nombre: "Seguidores", meta: "+500", herramienta: "Instagram", frecuenciaRevision: "MENSUAL" };
const pilares = ["Casos de éxito", "Detrás de cámaras"];

function etapa(e: EtapaRace, semanaInicio: number, semanaFin: number, peso: number): EtapaEmbudoMinima {
  return { etapa: e, semanaInicio, semanaFin, peso, pilares: ["Casos de éxito"], indicador };
}

const paralelo = [
  etapa("ALCANCE", 1, 13, 40),
  etapa("INTERACCION", 1, 13, 30),
  etapa("CONVERSION", 1, 13, 20),
  etapa("FIDELIZACION", 1, 13, 10),
];

const secuencial = [
  etapa("ALCANCE", 1, 10, 40),
  etapa("INTERACCION", 11, 20, 30),
  etapa("CONVERSION", 21, 30, 20),
  etapa("FIDELIZACION", 31, 35, 10),
];

describe("validarEmbudo", () => {
  it("RN-45: con clientes, las 4 etapas corren a la vez y es válido", () => {
    expect(validarEmbudo(paralelo, { semanasPlan: 13, tieneClientes: "ESTABLES", pilares })).toEqual([]);
  });

  it("RN-45: sin clientes, las etapas contiguas que cubren el plan son válidas", () => {
    expect(validarEmbudo(secuencial, { semanasPlan: 35, tieneClientes: "AUN_NO", pilares })).toEqual([]);
  });

  it("RN-45: los pesos deben sumar 100", () => {
    const r = validarEmbudo([...paralelo.slice(0, 3), etapa("FIDELIZACION", 1, 13, 20)], {
      semanasPlan: 13,
      tieneClientes: "ESTABLES",
      pilares,
    });
    expect(r).toContain("Los pesos suman 110, no 100.");
  });

  it("RN-45: siempre las 4 etapas de RACE, sin repetir", () => {
    const r = validarEmbudo([...paralelo.slice(0, 3), etapa("ALCANCE", 1, 13, 10)], {
      semanasPlan: 13,
      tieneClientes: "ESTABLES",
      pilares,
    });
    expect(r).toContain("Falta la etapa FIDELIZACION.");
    expect(r).toContain("La etapa ALCANCE está repetida.");
  });

  it("RN-45: las semanas deben caber en el plazo del plan", () => {
    const r = validarEmbudo(paralelo, { semanasPlan: 12, tieneClientes: "ESTABLES", pilares });
    expect(r.some((p) => p.includes("fuera del plan de 12 semanas"))).toBe(true);
  });

  it("RN-45: en paralelo, una etapa que no cubre todo el plan se rechaza", () => {
    const r = validarEmbudo([etapa("ALCANCE", 1, 6, 40), ...paralelo.slice(1)], {
      semanasPlan: 13,
      tieneClientes: "POCOS_IRREGULARES",
      pilares,
    });
    expect(r).toContain("Las etapas corren a la vez: ALCANCE debe ir de la semana 1 a la 13.");
  });

  it("RN-45: en secuencial, un hueco o un solape entre etapas se rechaza", () => {
    const conHueco = [secuencial[0], etapa("INTERACCION", 12, 20, 30), ...secuencial.slice(2)];
    expect(validarEmbudo(conHueco, { semanasPlan: 35, tieneClientes: "AUN_NO", pilares })).toContain(
      "Las etapas van una tras otra: INTERACCION debe empezar en la semana 11.",
    );
    const corto = [...secuencial.slice(0, 3), etapa("FIDELIZACION", 31, 34, 10)];
    expect(validarEmbudo(corto, { semanasPlan: 35, tieneClientes: "AUN_NO", pilares })).toContain(
      "La última etapa debe terminar en la semana 35.",
    );
  });

  it("RN-45: los pilares deben salir de la ficha, sin importar mayúsculas", () => {
    const conPilares = paralelo.map((e) => ({ ...e, pilares: ["  casos DE éxito "] }));
    expect(validarEmbudo(conPilares, { semanasPlan: 13, tieneClientes: "ESTABLES", pilares })).toEqual([]);
    const ajeno = [{ ...paralelo[0], pilares: ["Recetas"] }, ...paralelo.slice(1)];
    expect(validarEmbudo(ajeno, { semanasPlan: 13, tieneClientes: "ESTABLES", pilares })).toContain(
      'La etapa ALCANCE usa el pilar "Recetas", que no está en la ficha.',
    );
  });

  it("RN-48: cada etapa tiene un indicador completo", () => {
    const sinMeta = [{ ...paralelo[0], indicador: { ...indicador, meta: " " } }, ...paralelo.slice(1)];
    expect(validarEmbudo(sinMeta, { semanasPlan: 13, tieneClientes: "ESTABLES", pilares })).toContain(
      "El indicador de la etapa ALCANCE está incompleto.",
    );
  });
});

describe("etapasActivas", () => {
  it("RN-46: en secuencial hay una etapa activa por semana", () => {
    expect(etapasActivas(secuencial, 11).map((e) => e.etapa)).toEqual(["INTERACCION"]);
    expect(etapasActivas(secuencial, 35).map((e) => e.etapa)).toEqual(["FIDELIZACION"]);
  });

  it("RN-46: en paralelo están activas las 4", () => {
    expect(etapasActivas(paralelo, 7)).toHaveLength(4);
  });

  it("RN-46: fuera del plan no hay etapas activas", () => {
    expect(etapasActivas(secuencial, 36)).toEqual([]);
  });
});
