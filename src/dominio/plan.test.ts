import { describe, expect, it } from "vitest";
import {
  capasADesactualizarAlEditarProposito,
  capasADesactualizarAlRegenerar,
  datosFaltantes,
  estadoCalendario,
  estadoVigente,
  parametrosPlan,
  puedeAprobarCapa,
  puedeAprobarTramo,
  problemaBloqueFicha,
  puedeEditarFicha,
  puedeGenerarCapa,
  semanasDeMeses,
} from "./plan";

describe("puedeGenerarCapa", () => {
  it("RN-42: la ficha se genera solo con la entrevista completa", () => {
    expect(puedeGenerarCapa({ capa: "FICHA", entrevistaCompleta: true, estados: {} })).toBe(true);
    expect(puedeGenerarCapa({ capa: "FICHA", entrevistaCompleta: false, estados: {} })).toBe(false);
  });

  it("RN-41: la capa siguiente se genera con la anterior aprobada", () => {
    expect(
      puedeGenerarCapa({ capa: "PERSONAS", entrevistaCompleta: true, estados: { FICHA: "APROBADA" } }),
    ).toBe(true);
  });

  it("RN-43: no se genera si la anterior está en borrador, desactualizada o no existe", () => {
    for (const estados of [{ FICHA: "BORRADOR" }, { FICHA: "DESACTUALIZADA" }, {}] as const) {
      expect(puedeGenerarCapa({ capa: "PERSONAS", entrevistaCompleta: true, estados })).toBe(false);
    }
  });

  it("RN-43: una capa desactualizada se regenera si la anterior está aprobada", () => {
    expect(
      puedeGenerarCapa({
        capa: "EMBUDO",
        entrevistaCompleta: true,
        estados: { FICHA: "APROBADA", PERSONAS: "APROBADA", EMBUDO: "DESACTUALIZADA" },
      }),
    ).toBe(true);
  });
});

describe("puedeEditarFicha", () => {
  it("RN-44: la ficha en borrador se edita a mano", () => {
    expect(puedeEditarFicha("BORRADOR")).toBe(true);
  });

  it("RN-44: sin ficha generada no hay nada que editar", () => {
    expect(puedeEditarFicha(null)).toBe(false);
  });

  it("RN-44: la ficha aprobada o desactualizada no se edita: se regenera", () => {
    expect(puedeEditarFicha("APROBADA")).toBe(false);
    expect(puedeEditarFicha("DESACTUALIZADA")).toBe(false);
  });
});

describe("problemaBloqueFicha", () => {
  const dolores = (n: number) => Array.from({ length: n }, (_, i) => `Dolor ${i + 1}`);

  it("RN-64: los dolores editados van de 4 a 8", () => {
    expect(problemaBloqueFicha("dolores", dolores(4))).toBeNull();
    expect(problemaBloqueFicha("dolores", dolores(8))).toBeNull();
  });

  it("RN-64: con 3 o con 9 dolores no se guarda", () => {
    expect(problemaBloqueFicha("dolores", dolores(3))).toContain("entre 4 y 8");
    expect(problemaBloqueFicha("dolores", dolores(9))).toContain("entre 4 y 8");
  });

  it("RN-42: pilares, canales y formatos no quedan vacíos; supuestos y pendientes sí pueden", () => {
    expect(problemaBloqueFicha("pilares", [])).toContain("al menos uno");
    expect(problemaBloqueFicha("canales", [])).toContain("al menos uno");
    expect(problemaBloqueFicha("supuestos", [])).toBeNull();
    expect(problemaBloqueFicha("situacion", ["Una viñeta"])).toBeNull();
  });

  it("RN-44: pilares y canales rechazan marcas que no se entienden; las bien puestas pasan", () => {
    expect(problemaBloqueFicha("pilares", ["**Café**"])).toContain("marca que no se entiende");
    expect(problemaBloqueFicha("canales", ["*Instagram"])).toContain("marca que no se entiende");
    expect(problemaBloqueFicha("pilares", ["*Café:* de origen", "_Procesos_"])).toBeNull();
    expect(problemaBloqueFicha("situacion", ["**Markdown** en una viñeta"])).toBeNull();
    expect(problemaBloqueFicha("canales", ["Instagram @grupo_migdal", "contacto_migdal@gmail.com"])).toBeNull();
    expect(problemaBloqueFicha("canales", ["LinkedIn _"])).toContain("marca que no se entiende");
  });
});

describe("puedeAprobarCapa", () => {
  it("RN-44: se aprueba un borrador con la capa anterior aprobada", () => {
    expect(puedeAprobarCapa({ capa: "FICHA", estados: { FICHA: "BORRADOR" } })).toBe(true);
    expect(
      puedeAprobarCapa({ capa: "PERSONAS", estados: { FICHA: "APROBADA", PERSONAS: "BORRADOR" } }),
    ).toBe(true);
  });

  it("RN-43: una capa desactualizada no se aprueba: se regenera", () => {
    expect(
      puedeAprobarCapa({ capa: "PERSONAS", estados: { FICHA: "APROBADA", PERSONAS: "DESACTUALIZADA" } }),
    ).toBe(false);
  });

  it("RN-43: no se aprueba si la anterior no está aprobada, ni si ya está aprobada o no existe", () => {
    expect(
      puedeAprobarCapa({ capa: "PERSONAS", estados: { FICHA: "BORRADOR", PERSONAS: "BORRADOR" } }),
    ).toBe(false);
    expect(puedeAprobarCapa({ capa: "FICHA", estados: { FICHA: "APROBADA" } })).toBe(false);
    expect(puedeAprobarCapa({ capa: "FICHA", estados: {} })).toBe(false);
  });
});

describe("capasADesactualizarAlRegenerar", () => {
  it("RN-43: regenerar la ficha desactualiza las siguientes que existen", () => {
    expect(
      capasADesactualizarAlRegenerar("FICHA", {
        FICHA: "APROBADA",
        PERSONAS: "APROBADA",
        EMBUDO: "BORRADOR",
        ESQUELETO: "DESACTUALIZADA",
      }),
    ).toEqual(["PERSONAS", "EMBUDO", "ESQUELETO"]);
  });

  it("RN-43: no toca las anteriores ni las que no existen", () => {
    expect(
      capasADesactualizarAlRegenerar("PERSONAS", { FICHA: "APROBADA", PERSONAS: "APROBADA", EMBUDO: "BORRADOR" }),
    ).toEqual(["EMBUDO"]);
  });

  it("RN-43 y RN-49: regenerar el esqueleto desactualiza la muestra", () => {
    expect(
      capasADesactualizarAlRegenerar("ESQUELETO", {
        FICHA: "APROBADA",
        PERSONAS: "APROBADA",
        EMBUDO: "APROBADA",
        ESQUELETO: "APROBADA",
        MUESTRA: "APROBADA",
      }),
    ).toEqual(["MUESTRA"]);
  });

  it("RN-43: la última capa no desactualiza nada", () => {
    expect(
      capasADesactualizarAlRegenerar("MUESTRA", {
        FICHA: "APROBADA",
        PERSONAS: "APROBADA",
        EMBUDO: "APROBADA",
        ESQUELETO: "APROBADA",
        MUESTRA: "APROBADA",
      }),
    ).toEqual([]);
  });
});

describe("capasADesactualizarAlEditarProposito", () => {
  it("RN-19: editar un propósito confirmado desactualiza todas las capas que existen", () => {
    expect(capasADesactualizarAlEditarProposito({ FICHA: "APROBADA", PERSONAS: "BORRADOR" })).toEqual([
      "FICHA",
      "PERSONAS",
    ]);
  });

  it("RN-19: sin capas no hay nada que desactualizar", () => {
    expect(capasADesactualizarAlEditarProposito({})).toEqual([]);
  });
});

describe("parametrosPlan", () => {
  const respondido = (valor: unknown) => ({ estado: "RESPONDIDO" as const, valor: valor as never });

  it("RN-45 y RN-47: usa el máximo del plazo y el mínimo de la frecuencia", () => {
    const p = parametrosPlan({
      "situacion.tieneClientes": respondido("AUN_NO"),
      "objetivos.plazoPlan": respondido({ min: 6, max: 8 }),
      "accion.frecuencia": respondido({ min: 3, max: 5 }),
    });
    expect(p).toEqual({ tieneClientes: "AUN_NO", semanasPlan: 35, publicacionesPorSemana: 3 });
  });

  it("RN-45: si el plazo no tiene máximo, usa el mínimo", () => {
    const p = parametrosPlan({ "objetivos.plazoPlan": respondido({ min: 3, max: null }) });
    expect(p.semanasPlan).toBe(13);
  });

  it("RN-45: convierte meses a semanas con 52/12, redondeado", () => {
    expect([1, 3, 6, 12].map(semanasDeMeses)).toEqual([4, 13, 26, 52]);
  });

  it("RN-45 y RN-47: un dato supuesto, desconocido o sin valor queda en null", () => {
    const p = parametrosPlan({
      "situacion.tieneClientes": { estado: "DESCONOCIDO", valor: null },
      "objetivos.plazoPlan": { estado: "SUPUESTO", valor: null },
    });
    expect(p).toEqual({ tieneClientes: null, semanasPlan: null, publicacionesPorSemana: null });
  });

  it("RN-47: una frecuencia que no es un entero mayor o igual a 1 queda en null", () => {
    expect(parametrosPlan({ "accion.frecuencia": respondido({ min: 0.5, max: 1 }) }).publicacionesPorSemana).toBeNull();
    expect(parametrosPlan({ "accion.frecuencia": respondido({ min: 0, max: 2 }) }).publicacionesPorSemana).toBeNull();
  });
});

describe("datosFaltantes", () => {
  const vacios = { tieneClientes: null, semanasPlan: null, publicacionesPorSemana: null };

  it("RN-45: el embudo necesita tieneClientes y el plazo", () => {
    expect(datosFaltantes("EMBUDO", vacios)).toEqual(["situacion.tieneClientes", "objetivos.plazoPlan"]);
  });

  it("RN-47: el esqueleto necesita el plazo y la frecuencia", () => {
    expect(datosFaltantes("ESQUELETO", vacios)).toEqual(["objetivos.plazoPlan", "accion.frecuencia"]);
  });

  it("RN-42: la ficha y las personas no dependen de estos datos", () => {
    expect(datosFaltantes("FICHA", vacios)).toEqual([]);
    expect(datosFaltantes("PERSONAS", vacios)).toEqual([]);
  });

  it("RN-45: con todo el dato presente no falta nada", () => {
    expect(
      datosFaltantes("ESQUELETO", { tieneClientes: "ESTABLES", semanasPlan: 13, publicacionesPorSemana: 3 }),
    ).toEqual([]);
  });
});

describe("estadoVigente", () => {
  it("RN-43: una capa legible conserva su estado", () => {
    expect(estadoVigente("APROBADA", true)).toBe("APROBADA");
    expect(estadoVigente("BORRADOR", true)).toBe("BORRADOR");
  });

  it("RN-43: una capa que ya no se puede leer cuenta como desactualizada", () => {
    expect(estadoVigente("APROBADA", false)).toBe("DESACTUALIZADA");
    expect(estadoVigente("DESACTUALIZADA", false)).toBe("DESACTUALIZADA");
  });
});

describe("estadoCalendario", () => {
  it("RN-66: sin tramos, el calendario no existe todavía", () => {
    expect(estadoCalendario([])).toBeUndefined();
  });

  it("RN-66: con un tramo aprobado, el calendario cuenta como aprobado", () => {
    expect(estadoCalendario([{ estado: "BORRADOR" }, { estado: "APROBADA" }])).toBe("APROBADA");
  });

  it("RN-43 y RN-66: sin tramos aprobados, es borrador si alguno lo es; si no, desactualizado", () => {
    expect(estadoCalendario([{ estado: "DESACTUALIZADA" }, { estado: "BORRADOR" }])).toBe("BORRADOR");
    expect(estadoCalendario([{ estado: "DESACTUALIZADA" }])).toBe("DESACTUALIZADA");
  });
});

describe("puedeAprobarTramo", () => {
  it("RN-66: se aprueba un tramo en borrador con el embudo aprobado", () => {
    expect(puedeAprobarTramo("BORRADOR", { EMBUDO: "APROBADA" })).toBe(true);
  });

  it("RN-43: no se aprueba un tramo desactualizado, ya aprobado o sin el embudo aprobado", () => {
    expect(puedeAprobarTramo("DESACTUALIZADA", { EMBUDO: "APROBADA" })).toBe(false);
    expect(puedeAprobarTramo("APROBADA", { EMBUDO: "APROBADA" })).toBe(false);
    expect(puedeAprobarTramo("BORRADOR", { EMBUDO: "BORRADOR" })).toBe(false);
    expect(puedeAprobarTramo(null, { EMBUDO: "APROBADA" })).toBe(false);
  });
});
