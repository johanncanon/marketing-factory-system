import { describe, expect, it } from "vitest";
import {
  asignarIndices,
  avisosDoloresCalendario,
  doloresDisponibles,
  piezasPorSemanaDeTramo,
  ranurasCalendario,
  ranurasDeTramo,
  topeDolor,
  validarTramo,
  type FilaCalendarioMinima,
} from "./calendario";

describe("ranurasCalendario", () => {
  it("RN-66: sin clientes, cada ranura es de la única etapa activa esa semana, con índice fijo", () => {
    const embudo = [
      { etapa: "ALCANCE" as const, semanaInicio: 1, semanaFin: 2, peso: 50 },
      { etapa: "INTERACCION" as const, semanaInicio: 3, semanaFin: 3, peso: 50 },
    ];
    expect(ranurasCalendario({ semanasPlan: 3, piezasPorSemana: 2, embudo })).toEqual([
      { indice: 0, semana: 1, etapa: "ALCANCE" },
      { indice: 1, semana: 1, etapa: "ALCANCE" },
      { indice: 2, semana: 2, etapa: "ALCANCE" },
      { indice: 3, semana: 2, etapa: "ALCANCE" },
      { indice: 4, semana: 3, etapa: "INTERACCION" },
      { indice: 5, semana: 3, etapa: "INTERACCION" },
    ]);
  });

  it("RN-66: con clientes, las ranuras se reparten por déficit acumulado según el peso, con empates en orden de RACE", () => {
    const embudo = (["ALCANCE", "INTERACCION", "CONVERSION", "FIDELIZACION"] as const).map((etapa, i) => ({
      etapa,
      semanaInicio: 1,
      semanaFin: 4,
      peso: [40, 30, 20, 10][i],
    }));
    const ranuras = ranurasCalendario({ semanasPlan: 4, piezasPorSemana: 3, embudo });
    const letra = { ALCANCE: "A", INTERACCION: "I", CONVERSION: "C", FIDELIZACION: "F" } as const;
    expect(ranuras.map((r) => letra[r.etapa]).join("")).toBe("AICAIFACIAAI");
    expect(ranuras.map((r) => r.indice)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  });
});

describe("tramos", () => {
  const ranuras = [
    { indice: 0, semana: 1, etapa: "ALCANCE" as const },
    { indice: 1, semana: 1, etapa: "INTERACCION" as const },
    { indice: 2, semana: 1, etapa: "ALCANCE" as const },
    { indice: 3, semana: 2, etapa: "ALCANCE" as const },
    { indice: 4, semana: 2, etapa: "INTERACCION" as const },
  ];
  const alcance = ranurasDeTramo(ranuras, "ALCANCE");

  it("RN-66: el tramo de una etapa son sus ranuras, con cuántas piezas lleva cada semana", () => {
    expect(alcance.map((r) => r.indice)).toEqual([0, 2, 3]);
    expect(piezasPorSemanaDeTramo(alcance)).toEqual([
      { semana: 1, piezas: 2 },
      { semana: 2, piezas: 1 },
    ]);
  });

  it("RN-66: cada fila toma el índice de su ranura, en orden dentro de su semana", () => {
    const filas = [
      { semana: 1, tema: "a" },
      { semana: 2, tema: "b" },
      { semana: 1, tema: "c" },
    ];
    expect(asignarIndices(filas, alcance).map((f) => [f.tema, f.indice])).toEqual([
      ["a", 0],
      ["b", 3],
      ["c", 2],
    ]);
  });

  const listas = {
    etapa: "ALCANCE" as const,
    ranuras: alcance,
    pilares: ["Casos de éxito"],
    canales: ["Instagram", "LinkedIn"],
    formatos: ["Reel", "Carrusel"],
    personas: ["Laura, la emprendedora"],
  };
  const fila = (semana: number, cambios: Partial<FilaCalendarioMinima> = {}): FilaCalendarioMinima => ({
    semana,
    etapa: "ALCANCE",
    pilar: "Casos de éxito",
    persona: "Laura, la emprendedora",
    canal: "Instagram",
    formato: "Reel",
    ...cambios,
  });

  it("RN-47 y RN-66: un tramo con sus semanas, su cantidad por semana y las listas de la ficha es válido", () => {
    expect(validarTramo([fila(1), fila(1, { canal: "linkedin" }), fila(2)], listas)).toEqual([]);
  });

  it("RN-66: rechaza una semana que no es del tramo, otra etapa y una cantidad distinta por semana", () => {
    expect(validarTramo([fila(1), fila(2, { etapa: "INTERACCION" }), fila(5)], listas)).toEqual([
      "Semana 2: la pieza es de INTERACCION y el tramo es de ALCANCE.",
      "Hay una pieza en la semana 5, que no es de este tramo.",
      "La semana 1 tiene 1 piezas y debe tener 2.",
    ]);
  });

  it("RN-47: pilar, canal, formato y persona salen de la ficha y de las personas aprobadas", () => {
    const r = validarTramo(
      [fila(1, { pilar: "Recetas", canal: "TikTok", formato: "Blog", persona: "Pedro" }), fila(1), fila(2)],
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

describe("topeDolor", () => {
  it("RN-65: el tope es el 15 % de las filas, redondeado hacia arriba", () => {
    expect(topeDolor(105, 20)).toBe(16);
    expect(topeDolor(8, 10)).toBe(2);
  });

  it("RN-65: los dolores disponibles son los motivos distintos de las buyer personas", () => {
    expect(doloresDisponibles([{ motivos: ["Ruido", "Precio"] }, { motivos: ["ruido ", "Wifi"] }])).toBe(3);
  });

  it("RN-65: si hay pocos dolores disponibles, el tope sube a la cuota pareja", () => {
    expect(topeDolor(105, 3)).toBe(35);
    expect(topeDolor(10, 0)).toBe(10);
  });
});

describe("avisosDoloresCalendario", () => {
  const personas = [
    { nombre: "Laura", motivos: ["Estudiar tranquila", "Ruido", "Precio"] },
    { nombre: "Oficinas", motivos: ["Café para reuniones", "Pedidos tarde"] },
  ];
  // Los dolores que ataca la etapa del tramo.
  const doloresEtapa = ["Ruido", "Pedidos tarde"];
  const f = (persona: string, dolor: string, escena = "Época de exámenes") => ({ semana: 1, persona, dolor, escena });
  // 8 filas y 5 motivos disponibles: el tope es 2 (15 % de 8, hacia arriba).
  const validas = [
    f("Laura", "Ruido"),
    f("Laura", "ruido "),
    f("Oficinas", "Pedidos tarde"),
    f("Oficinas", "Pedidos tarde"),
    f("Laura", "Precio"),
    f("Laura", "Estudiar tranquila"),
    f("Oficinas", "Café para reuniones"),
    f("Oficinas", "Café para reuniones"),
  ];

  it("RN-65: sin avisos si cada fila usa un motivo de su buyer persona, la etapa queda cubierta y nadie pasa del tope", () => {
    expect(avisosDoloresCalendario(validas, personas, doloresEtapa)).toEqual([]);
  });

  it("RN-65: la cobertura es solo de los dolores de la etapa del tramo", () => {
    expect(avisosDoloresCalendario([f("Laura", "Ruido"), f("Oficinas", "Pedidos tarde")], personas, doloresEtapa)).toEqual(
      [],
    );
    const sinEtapa = [f("Laura", "Precio"), f("Oficinas", "Café para reuniones")];
    expect(avisosDoloresCalendario(sinEtapa, personas, doloresEtapa)).toEqual([
      "Ninguna fila usa el dolor «Ruido».",
      "Ninguna fila usa el dolor «Pedidos tarde».",
    ]);
  });

  it("RN-65: avisa un dolor que no es de su buyer persona y una escena vacía", () => {
    const filas = [
      f("Laura", "Pedidos tarde"),
      f("Laura", "Ruido", "  "),
      f("Oficinas", "Pedidos tarde"),
      f("Laura", "Precio"),
      f("Oficinas", "Café para reuniones"),
      f("Oficinas", "Café para reuniones"),
    ];
    // 6 filas y 5 motivos: el tope es 2.
    expect(avisosDoloresCalendario(filas, personas, doloresEtapa)).toEqual([
      "Fila 1 (semana 1): el dolor «Pedidos tarde» no es de la buyer persona «Laura».",
      "Fila 2 (semana 1): falta la escena.",
    ]);
  });

  it("RN-65: avisa un dolor que pasa del tope", () => {
    const filas = [...validas.slice(0, 7), f("Laura", "Ruido")];
    expect(avisosDoloresCalendario(filas, personas, doloresEtapa)).toEqual([
      "El dolor «Ruido» aparece en 3 filas; el máximo es 2.",
    ]);
  });
});
