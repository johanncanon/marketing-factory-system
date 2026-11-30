import { describe, expect, it } from "vitest";
import { validarEsqueleto, type FilaCalendarioMinima } from "./calendario";

const embudo = [
  { etapa: "ALCANCE" as const, semanaInicio: 1, semanaFin: 1 },
  { etapa: "INTERACCION" as const, semanaInicio: 2, semanaFin: 2 },
];
const listas = {
  semanasPlan: 2,
  publicacionesPorSemana: 2,
  embudo,
  pilares: ["Casos de éxito"],
  canales: ["Instagram", "LinkedIn"],
  formatos: ["Reel", "Carrusel"],
  personas: ["Laura, la emprendedora"],
};

function fila(semana: number, etapa: FilaCalendarioMinima["etapa"], cambios: Partial<FilaCalendarioMinima> = {}) {
  return {
    semana,
    etapa,
    pilar: "Casos de éxito",
    persona: "Laura, la emprendedora",
    canal: "Instagram",
    formato: "Reel",
    ...cambios,
  };
}

const valido = [fila(1, "ALCANCE"), fila(1, "ALCANCE", { canal: "linkedin" }), fila(2, "INTERACCION"), fila(2, "INTERACCION")];

describe("validarEsqueleto", () => {
  it("RN-47: una fila por pieza, tantas por semana como la frecuencia, es válido", () => {
    expect(validarEsqueleto(valido, listas)).toEqual([]);
  });

  it("RN-47: cada semana debe tener exactamente la frecuencia de Acción", () => {
    const r = validarEsqueleto(valido.slice(0, 3), listas);
    expect(r).toEqual(["La semana 2 tiene 1 piezas y debe tener 2."]);
  });

  it("RN-47: una semana fuera del plan se rechaza", () => {
    const r = validarEsqueleto([...valido, fila(3, "INTERACCION")], listas);
    expect(r).toContain("Hay una pieza en la semana 3, fuera del plan de 2 semanas.");
  });

  it("RN-47: la etapa de cada fila debe estar activa esa semana según el embudo", () => {
    const r = validarEsqueleto([fila(1, "INTERACCION"), ...valido.slice(1)], listas);
    expect(r).toContain("Semana 1: la etapa INTERACCION no está activa esa semana.");
  });

  it("RN-47: pilar, canal, formato y persona salen de la ficha y de las personas aprobadas", () => {
    const r = validarEsqueleto(
      [fila(1, "ALCANCE", { pilar: "Recetas", canal: "TikTok", formato: "Blog", persona: "Pedro" }), ...valido.slice(1)],
      listas,
    );
    expect(r).toEqual([
      'Semana 1: el pilar "Recetas" no está en la ficha.',
      'Semana 1: el canal "TikTok" no está en la ficha.',
      'Semana 1: el formato "Blog" no está en la ficha.',
      'Semana 1: la persona "Pedro" no está aprobada.',
    ]);
  });
});
