import { describe, expect, it } from "vitest";
import {
  asignarIndices,
  avisosDoloresCalendario,
  avisosLargosCalendario,
  diaDeRanura,
  doloresDisponibles,
  numeroDeFila,
  piezasPorSemanaDeTramo,
  ranurasCalendario,
  ranurasDeTramo,
  textoDia,
  topeDolor,
  validarTramo,
  type DiaSemana,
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
    tipos: ["CARRUSEL", "VIDEO", "IMAGEN", "TEXTO", "CORREO", "BLOG", "PAGINA"],
    permitidas: { intenciones: ["ENTRETENER", "EDUCAR"], formulas: ["PAS", "BAB"] },
  };
  const fila = (semana: number, cambios: Partial<FilaCalendarioMinima> = {}): FilaCalendarioMinima => ({
    semana,
    etapa: "ALCANCE",
    pilar: "Casos de éxito",
    persona: "Laura, la emprendedora",
    canal: "Instagram",
    formato: "Reel",
    tipo: "VIDEO",
    intencion: "EDUCAR",
    formula: "PAS",
    ...cambios,
  });

  it("RN-47 y RN-66: un tramo con sus semanas, su cantidad por semana y las listas de la ficha es válido", () => {
    expect(validarTramo([fila(1), fila(1, { canal: "linkedin" }), fila(2)], listas)).toEqual([]);
  });

  it("RN-47 y RN-67: acepta cualquier intención y fórmula permitida para la etapa", () => {
    const filas = [
      fila(1, { intencion: "ENTRETENER", formula: "BAB" }),
      fila(1, { tipo: "CARRUSEL", formato: "Carrusel" }),
      fila(2, { intencion: "EDUCAR", formula: "BAB" }),
    ];
    expect(validarTramo(filas, listas)).toEqual([]);
  });

  it("RN-47 y RN-67: rechaza un tipo fuera de los 7 y una intención o fórmula no permitida para la etapa", () => {
    const r = validarTramo(
      [fila(1, { tipo: "PODCAST" }), fila(1, { intencion: "CONVENCER" }), fila(2, { formula: "AIDA" })],
      listas,
    );
    expect(r).toEqual([
      'Semana 1: el tipo "PODCAST" no es uno de los 7 tipos.',
      "Semana 1: la intención CONVENCER no está permitida en ALCANCE.",
      "Semana 2: la fórmula AIDA no está permitida en ALCANCE.",
    ]);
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

  it("RN-65: los dolores disponibles son los dolores distintos de las buyer personas", () => {
    expect(doloresDisponibles([{ dolores: ["Ruido", "Precio"] }, { dolores: ["ruido ", "Wifi"] }])).toBe(3);
  });

  it("RN-65: si hay pocos dolores disponibles, el tope sube a la cuota pareja", () => {
    expect(topeDolor(105, 3)).toBe(35);
    expect(topeDolor(10, 0)).toBe(10);
  });
});

describe("avisosDoloresCalendario", () => {
  const personas = [
    { nombre: "Laura", dolores: ["Ruido", "Precio", "Wifi lento"] },
    { nombre: "Oficinas", dolores: ["Pedidos tarde", "Café frío en reuniones"] },
  ];
  // Los dolores que ataca la etapa del tramo.
  const doloresEtapa = ["Ruido", "Pedidos tarde"];
  let indice = 0;
  const f = (persona: string, dolor: string, escena = "Época de exámenes") => ({
    indice: indice++,
    semana: 1,
    persona,
    dolor,
    escena,
  });
  // 8 filas y 5 dolores disponibles: el tope es 2 (15 % de 8, hacia arriba).
  const validas = [
    f("Laura", "Ruido"),
    f("Laura", "ruido "),
    f("Oficinas", "Pedidos tarde"),
    f("Oficinas", "Pedidos tarde"),
    f("Laura", "Precio"),
    f("Laura", "Wifi lento"),
    f("Oficinas", "Café frío en reuniones"),
    f("Oficinas", "Café frío en reuniones"),
  ];

  it("RN-65: sin avisos si cada fila usa un dolor de su buyer persona, la etapa queda cubierta y nadie pasa del tope", () => {
    expect(avisosDoloresCalendario(validas, personas, doloresEtapa)).toEqual([]);
  });

  it("RN-65: la cobertura es solo de los dolores de la etapa del tramo", () => {
    expect(avisosDoloresCalendario([f("Laura", "Ruido"), f("Oficinas", "Pedidos tarde")], personas, doloresEtapa)).toEqual(
      [],
    );
    const sinEtapa = [f("Laura", "Precio"), f("Oficinas", "Café frío en reuniones")];
    expect(avisosDoloresCalendario(sinEtapa, personas, doloresEtapa)).toEqual([
      "Ninguna fila usa el dolor «Ruido».",
      "Ninguna fila usa el dolor «Pedidos tarde».",
    ]);
  });

  it("RN-65: avisa, con el N° de la fila, un dolor que no es de su buyer persona y una escena vacía", () => {
    const filas = [
      { ...f("Laura", "Pedidos tarde"), indice: 0 },
      { ...f("Laura", "Ruido", "  "), indice: 3 },
      f("Oficinas", "Pedidos tarde"),
      f("Laura", "Precio"),
      f("Oficinas", "Café frío en reuniones"),
      f("Oficinas", "Café frío en reuniones"),
    ];
    // 6 filas y 5 dolores: el tope es 2.
    expect(avisosDoloresCalendario(filas, personas, doloresEtapa)).toEqual([
      "N° 1 (semana 1): el dolor «Pedidos tarde» no es de la buyer persona «Laura».",
      "N° 4 (semana 1): falta la escena.",
    ]);
  });

  it("RN-64 y RN-65: una necesidad o una objeción ya no vale como dolor de la fila", () => {
    const conNecesidad = [...validas.slice(0, 5), { ...f("Laura", "Estudiar tranquila"), indice: 9 }];
    expect(avisosDoloresCalendario(conNecesidad, personas, doloresEtapa)).toEqual([
      "N° 10 (semana 1): el dolor «Estudiar tranquila» no es de la buyer persona «Laura».",
    ]);
  });

  it("RN-65: un dolor copiado sin su punto final cuenta como el mismo, para la buyer persona, la cobertura y el tope", () => {
    const conPunto = [{ nombre: "Laura", dolores: ["Ruido en la sala.", "Wifi lento."] }];
    const filas = [
      { ...f("Laura", "Ruido en la sala"), indice: 0 },
      { ...f("Laura", "ruido en la sala."), indice: 1 },
      { ...f("Laura", "Wifi lento"), indice: 2 },
      { ...f("Laura", "Ruido en el patio"), indice: 3 },
    ];
    // 4 filas y 2 dolores: el tope es 2; "Ruido en la sala" va en 2 filas.
    expect(avisosDoloresCalendario(filas, conPunto, ["Ruido en la sala."])).toEqual([
      "N° 4 (semana 1): el dolor «Ruido en el patio» no es de la buyer persona «Laura».",
    ]);
    expect(doloresDisponibles([{ dolores: ["Ruido en la sala.", "ruido en la sala"] }])).toBe(1);
  });

  it("RN-65: avisa un dolor que pasa del tope", () => {
    const filas = [...validas.slice(0, 7), f("Laura", "Ruido")];
    expect(avisosDoloresCalendario(filas, personas, doloresEtapa)).toEqual([
      "El dolor «Ruido» aparece en 3 filas; el máximo es 2.",
    ]);
  });
});

describe("avisosLargosCalendario", () => {
  const f = (cambios: Partial<{ tema: string; llamadoAccion: string; escena: string }> = {}) => ({
    indice: 4,
    semana: 2,
    tema: "Por qué tostamos cada martes y qué cambia en la taza",
    llamadoAccion: "Guardar para el lunes",
    escena: "Un lunes a las 8, con la fila larga y el bus por pasar.",
    ...cambios,
  });
  const palabras = (n: number) => Array.from({ length: n }, () => "café").join(" ");

  it("RN-65: sin avisos si tema, CTA y escena están dentro de su largo, también en el borde", () => {
    expect(avisosLargosCalendario([f()])).toEqual([]);
    expect(avisosLargosCalendario([f({ tema: palabras(12), llamadoAccion: palabras(5), escena: palabras(20) })])).toEqual(
      [],
    );
  });

  it("RN-65: avisa, sin bloquear, el tema, el CTA y la escena que pasan de su largo", () => {
    expect(avisosLargosCalendario([f({ tema: palabras(13), llamadoAccion: palabras(6), escena: palabras(21) })])).toEqual([
      "N° 5 (semana 2): el tema tiene 13 palabras; el máximo es 12.",
      "N° 5 (semana 2): el CTA tiene 6 palabras; el máximo es 5.",
      "N° 5 (semana 2): la escena tiene 21 palabras; el máximo es 20.",
    ]);
  });
});

describe("número y día de cada fila", () => {
  const tabla = [
    ["MAR"],
    ["MAR", "JUE"],
    ["LUN", "MIE", "VIE"],
    ["LUN", "MAR", "JUE", "VIE"],
    ["LUN", "MAR", "MIE", "JUE", "VIE"],
    ["LUN", "MAR", "MIE", "JUE", "VIE", "SAB"],
  ] as const satisfies readonly (readonly DiaSemana[])[];

  it("RN-47: el N° es el índice de la ranura más 1", () => {
    expect(numeroDeFila(0)).toBe(1);
    expect(numeroDeFila(24)).toBe(25);
  });

  it("RN-47: el día sale de la posición de la ranura en su semana, según la tabla", () => {
    // 3 por semana: la ranura 4 es la segunda de la semana 2.
    expect([3, 4, 5].map((i) => diaDeRanura(i, 3, tabla))).toEqual(["LUN", "MIE", "VIE"]);
    expect([0, 1].map((i) => diaDeRanura(i, 2, tabla))).toEqual(["MAR", "JUE"]);
    expect(diaDeRanura(7, 1, tabla)).toBe("MAR");
  });

  it("RN-47: con más piezas que días, los días se reparten en orden y se repiten", () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((i) => diaDeRanura(i, 7, tabla))).toEqual([
      "LUN",
      "LUN",
      "MAR",
      "MIE",
      "JUE",
      "VIE",
      "SAB",
    ]);
  });

  it("RN-47 y RN-62: sin fecha, el día va con su semana; con fecha, la fecha real de ese día en su semana", () => {
    expect(textoDia({ semana: 3, dia: "MAR", inicio: null })).toBe("S3 · Mar");
    // El 13 de enero de 2025 es lunes.
    expect(textoDia({ semana: 1, dia: "MAR", inicio: "2025-01-13" })).toBe("Mar 14-ene");
    expect(textoDia({ semana: 3, dia: "VIE", inicio: "2025-01-13" })).toBe("Vie 31-ene");
  });

  it("RN-47 y RN-62: si la semana empieza a mitad de semana, el día cae dentro de esos 7 días, aunque cambie de mes", () => {
    // El 15 de enero de 2025 es miércoles: la semana 1 va del 15 al 21.
    expect(textoDia({ semana: 1, dia: "LUN", inicio: "2025-01-15" })).toBe("Lun 20-ene");
    expect(textoDia({ semana: 1, dia: "MIE", inicio: "2025-01-15" })).toBe("Mié 15-ene");
    expect(textoDia({ semana: 3, dia: "LUN", inicio: "2025-01-15" })).toBe("Lun 3-feb");
  });

  it("RN-62: una fecha que no es válida se trata como sin fecha", () => {
    expect(textoDia({ semana: 2, dia: "SAB", inicio: "2025-02-30" })).toBe("S2 · Sáb");
  });
});
