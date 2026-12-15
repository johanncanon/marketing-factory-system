import { describe, expect, it } from "vitest";
import {
  fechaDeSemana,
  etapasDelCalendario,
  hojasDe,
  leerFecha,
  leerFechaInicio,
  modulosDisponibles,
  modulosNoDisponibles,
  nombreArchivoExcel,
} from "./excel";

describe("modulosDisponibles", () => {
  it("RN-62: con el embudo, el esqueleto aprobados y una pieza vigente, ofrece los tres módulos", () => {
    expect(
      modulosDisponibles({
        estados: { FICHA: "APROBADA", PERSONAS: "APROBADA", EMBUDO: "APROBADA", ESQUELETO: "APROBADA" },
        piezas: [{ estado: "DESACTUALIZADA" }, { estado: "REDACTADA" }],
      }),
    ).toEqual(["ESENCIAL", "CALENDARIO", "PIEZAS"]);
  });

  it("RN-62: con solo el embudo aprobado, ofrece solo Esencial", () => {
    expect(
      modulosDisponibles({
        estados: { EMBUDO: "APROBADA", ESQUELETO: "BORRADOR" },
        piezas: [{ estado: "DESACTUALIZADA" }],
      }),
    ).toEqual(["ESENCIAL"]);
  });

  it("RN-62: sin el embudo aprobado no ofrece nada, aunque haya piezas", () => {
    expect(
      modulosDisponibles({
        estados: { EMBUDO: "DESACTUALIZADA", ESQUELETO: "APROBADA" },
        piezas: [{ estado: "APROBADA" }],
      }),
    ).toEqual([]);
  });
});

describe("modulosNoDisponibles", () => {
  it("RN-62: devuelve los módulos pedidos que no se ofrecen", () => {
    expect(modulosNoDisponibles(["CALENDARIO", "PIEZAS"], ["ESENCIAL", "CALENDARIO"])).toEqual(["PIEZAS"]);
  });

  it("RN-62: vacío si todo lo pedido está disponible", () => {
    expect(modulosNoDisponibles(["ESENCIAL"], ["ESENCIAL"])).toEqual([]);
  });
});

describe("hojasDe", () => {
  it("RN-62: Esencial lleva ficha, personas, embudo y control", () => {
    expect(hojasDe(["ESENCIAL"], false)).toEqual(["FICHA", "PERSONAS", "EMBUDO", "CONTROL"]);
  });

  it("RN-62: con la muestra aprobada, toda descarga trae la voz y tono de marca después de las buyer personas", () => {
    expect(hojasDe(["ESENCIAL"], true)).toEqual(["FICHA", "PERSONAS", "VOZ_TONO_MARCA", "EMBUDO", "CONTROL"]);
    expect(hojasDe(["ESENCIAL", "PIEZAS"], true)).toContain("VOZ_TONO_MARCA");
  });

  it("RN-62: el calendario sin las piezas agrega la muestra aprobada", () => {
    expect(hojasDe(["ESENCIAL", "CALENDARIO"], true)).toEqual([
      "FICHA",
      "PERSONAS",
      "VOZ_TONO_MARCA",
      "EMBUDO",
      "GUIA_CALENDARIO",
      "CALENDARIO",
      "CONTROL",
      "MUESTRA",
    ]);
  });

  it("RN-62: sin la muestra aprobada, el calendario va sin la hoja Muestra", () => {
    expect(hojasDe(["ESENCIAL", "CALENDARIO"], false)).not.toContain("MUESTRA");
  });

  it("RN-62: con las piezas ya no va la muestra", () => {
    expect(hojasDe(["ESENCIAL", "CALENDARIO", "PIEZAS"], true)).toEqual([
      "FICHA",
      "PERSONAS",
      "VOZ_TONO_MARCA",
      "EMBUDO",
      "GUIA_CALENDARIO",
      "CALENDARIO",
      "PIEZAS",
      "CONTROL",
    ]);
  });

  it("RN-62: Esencial va siempre, aunque no se pida", () => {
    expect(hojasDe(["PIEZAS"], false)).toEqual(["FICHA", "PERSONAS", "EMBUDO", "PIEZAS", "CONTROL"]);
  });

  it("RN-62 y RN-67: la guía del calendario va solo con el calendario, justo antes de él", () => {
    const conCalendario = hojasDe(["ESENCIAL", "CALENDARIO"], false);
    expect(conCalendario.indexOf("GUIA_CALENDARIO")).toBe(conCalendario.indexOf("CALENDARIO") - 1);
    expect(hojasDe(["ESENCIAL", "PIEZAS"], true)).not.toContain("GUIA_CALENDARIO");
  });
});

describe("etapasDelCalendario", () => {
  it("RN-62 y RN-66: separa las etapas con tramo aprobado de las pendientes, en el orden de RACE", () => {
    const embudo = ["ALCANCE", "INTERACCION", "CONVERSION", "FIDELIZACION"] as const;
    expect(etapasDelCalendario([...embudo], ["CONVERSION", "ALCANCE"])).toEqual({
      incluidas: ["ALCANCE", "CONVERSION"],
      pendientes: ["INTERACCION", "FIDELIZACION"],
    });
  });

  it("RN-62: con todas aprobadas no hay pendientes", () => {
    const todas = ["ALCANCE", "INTERACCION", "CONVERSION", "FIDELIZACION"] as const;
    expect(etapasDelCalendario([...todas], [...todas]).pendientes).toEqual([]);
  });
});

describe("fechaDeSemana", () => {
  it("RN-47: la semana 1 empieza en la fecha de inicio", () => {
    expect(fechaDeSemana("2027-02-01", 1)).toBe("2027-02-01");
  });

  it("RN-62: cada semana empieza 7 días después de la anterior, cruzando mes y año", () => {
    expect(fechaDeSemana("2027-02-01", 5)).toBe("2027-03-01");
    expect(fechaDeSemana("2026-12-28", 2)).toBe("2027-01-04");
  });

  it("RN-62: una fecha inválida no da fecha", () => {
    expect(fechaDeSemana("2027-02-30", 1)).toBeNull();
  });
});

describe("leerFecha", () => {
  it("RN-62: lee fechas completas en los formatos usuales", () => {
    expect(leerFecha("2027-02-01")).toBe("2027-02-01");
    expect(leerFecha("1/2/2027")).toBe("2027-02-01");
    expect(leerFecha("01-02-2027")).toBe("2027-02-01");
    expect(leerFecha("15.03.2027")).toBe("2027-03-15");
    expect(leerFecha("1 de febrero de 2027")).toBe("2027-02-01");
    expect(leerFecha("El 3 de Septiembre del 2027")).toBe("2027-09-03");
    expect(leerFecha("lunes 1 de marzo de 2027")).toBe("2027-03-01");
  });

  it("RN-62: una fecha que no existe no se lee", () => {
    expect(leerFecha("31/02/2027")).toBeNull();
    expect(leerFecha("29 de febrero de 2027")).toBeNull();
  });

  it("RN-62: sin día, mes y año no se lee", () => {
    expect(leerFecha("febrero de 2027")).toBeNull();
    expect(leerFecha("después de Navidad")).toBeNull();
    expect(leerFecha("1 de febrero")).toBeNull();
  });
});

describe("leerFechaInicio", () => {
  it("RN-62: lee accion.fechaInicio respondida", () => {
    expect(leerFechaInicio({ estado: "RESPONDIDO", valor: "1 de febrero de 2027" })).toBe("2027-02-01");
  });

  it("RN-62: un supuesto o un dato que falta no prellena la fecha", () => {
    expect(leerFechaInicio({ estado: "SUPUESTO", valor: "2027-02-01" })).toBeNull();
    expect(leerFechaInicio(undefined)).toBeNull();
  });

  it("RN-62: un valor que no es texto no se lee", () => {
    expect(leerFechaInicio({ estado: "RESPONDIDO", valor: ["2027-02-01"] })).toBeNull();
  });
});

describe("nombreArchivoExcel", () => {
  const hoy = new Date(2026, 10, 30, 23, 30);

  it("RN-62: dice el proyecto, los módulos y la fecha de descarga", () => {
    expect(nombreArchivoExcel({ proyecto: "Software Factory", modulos: ["ESENCIAL", "CALENDARIO", "PIEZAS"], hoy })).toBe(
      "Plan-Software-Factory-Esencial-Calendario-Piezas-2026-11-30.xlsx",
    );
  });

  it("RN-62: siempre nombra Esencial y los módulos en orden fijo", () => {
    expect(nombreArchivoExcel({ proyecto: "Café", modulos: ["PIEZAS"], hoy })).toBe(
      "Plan-Café-Esencial-Piezas-2026-11-30.xlsx",
    );
  });

  it("RN-62: quita los caracteres que no valen en un nombre de archivo", () => {
    expect(nombreArchivoExcel({ proyecto: ' A/B: "Tienda"  ñ ', modulos: [], hoy })).toBe(
      "Plan-AB-Tienda-ñ-Esencial-2026-11-30.xlsx",
    );
  });

  it("RN-62: un nombre que queda vacío se reemplaza por Proyecto", () => {
    expect(nombreArchivoExcel({ proyecto: "???", modulos: [], hoy })).toBe("Plan-Proyecto-Esencial-2026-11-30.xlsx");
  });
});
