import { describe, expect, it } from "vitest";
import { partesConFormato, partesPilar, sinFormato, sinFormatoEnListas } from "./formato";

const n = (texto: string) => ({ texto, negrita: true, cursiva: false });
const c = (texto: string) => ({ texto, negrita: false, cursiva: true });
const p = (texto: string) => ({ texto, negrita: false, cursiva: false });

describe("partesConFormato", () => {
  it("RN-44: *texto* va en negrita y _texto_ en cursiva, como en WhatsApp", () => {
    expect(partesConFormato("El tono es *cercano* y _claro_.")).toEqual([
      p("El tono es "),
      n("cercano"),
      p(" y "),
      c("claro"),
      p("."),
    ]);
  });

  it("RN-44: la marca puede abarcar varias palabras y combinarse", () => {
    expect(partesConFormato("*sin sorpresas*")).toEqual([n("sin sorpresas")]);
    expect(partesConFormato("*_muy claro_*")).toEqual([{ texto: "muy claro", negrita: true, cursiva: true }]);
  });

  it("RN-44: sin formato, el texto sale entero", () => {
    expect(partesConFormato("Plazo: 3 meses")).toEqual([p("Plazo: 3 meses")]);
    expect(partesConFormato("")).toEqual([]);
  });

  it("RN-44: marcas sueltas, con espacio, dentro de una palabra o sin cerrar quedan como texto", () => {
    for (const texto of ["5 * 3 * 2", "* hola *", "nombre_de_archivo", "*sin cerrar", "a*b*c", "_ hola_"]) {
      expect(partesConFormato(texto)).toEqual([p(texto)]);
    }
  });

  it("RN-44: la negrita de Markdown (**texto**) queda como texto, como en WhatsApp", () => {
    expect(partesConFormato("**hola**")).toEqual([p("**hola**")]);
    expect(partesConFormato("*hola**")).toEqual([p("*hola**")]);
    expect(sinFormato("Es **clave** y *útil*")).toBe("Es **clave** y útil");
  });

  it("RN-44: precios, porcentajes, correos y signos alrededor funcionan", () => {
    expect(partesConFormato("Cuesta *$20.000*")).toEqual([p("Cuesta "), n("$20.000")]);
    expect(partesConFormato("¡*Oferta*!")).toEqual([p("¡"), n("Oferta"), p("!")]);
    expect(partesConFormato("juan_perez@mail.com")).toEqual([p("juan_perez@mail.com")]);
  });

  it("RN-44: la marca no cruza un salto de línea", () => {
    expect(partesConFormato("*uno\ndos*")).toEqual([p("*uno\ndos*")]);
  });
});

describe("sinFormato", () => {
  it("RN-44: quita las marcas y deja el texto", () => {
    expect(sinFormato("El tono es *cercano* y _claro_.")).toBe("El tono es cercano y claro.");
    expect(sinFormato("5 * 3")).toBe("5 * 3");
  });
});

describe("partesPilar", () => {
  it("RN-44: un título en negrita es el nombre del pilar, sin los dos puntos; lo demás, su descripción", () => {
    expect(partesPilar("*Respaldo jurídico para constructoras:*\nHablar de sus necesidades legales.")).toEqual({
      nombre: "Respaldo jurídico para constructoras",
      descripcion: "Hablar de sus necesidades legales.",
    });
    expect(partesPilar("*Colombia como oportunidad*: posicionar a Migdal")).toEqual({
      nombre: "Colombia como oportunidad",
      descripcion: "posicionar a Migdal",
    });
  });

  it("RN-44: sin título en negrita, el nombre es el pilar entero sin marcas", () => {
    expect(partesPilar("Café de origen")).toEqual({ nombre: "Café de origen", descripcion: "" });
    expect(partesPilar("Café de _origen_")).toEqual({ nombre: "Café de origen", descripcion: "" });
    // Solo una palabra en negrita, sin dos puntos: no es un título.
    expect(partesPilar("*Café* de origen")).toEqual({ nombre: "Café de origen", descripcion: "" });
  });

  it("RN-44: el título también se separa con un salto de línea o una raya, y se ignora la numeración", () => {
    expect(partesPilar("*Casos de éxito*\nMostrar proyectos")).toEqual({ nombre: "Casos de éxito", descripcion: "Mostrar proyectos" });
    expect(partesPilar("*Casos de éxito* — mostrar proyectos")).toEqual({ nombre: "Casos de éxito", descripcion: "mostrar proyectos" });
    expect(partesPilar("1. *Casos:* mostrar")).toEqual({ nombre: "Casos", descripcion: "mostrar" });
    expect(partesPilar("- *Casos:* mostrar")).toEqual({ nombre: "Casos", descripcion: "mostrar" });
  });

  it("RN-44: un pilar entero en negrita no tiene descripción", () => {
    expect(partesPilar("*Tutelas*")).toEqual({ nombre: "Tutelas", descripcion: "" });
  });
});

describe("sinFormatoEnListas", () => {
  it("RN-44: de cada pilar queda su nombre, los canales sin marcas, y lo demás igual", () => {
    const ficha = { pilares: ["*Tutelas:* derechos de petición", "Procesos"], canales: ["_LinkedIn_"], dolores: ["Un *dolor*"] };
    expect(sinFormatoEnListas(ficha)).toEqual({
      pilares: ["Tutelas", "Procesos"],
      canales: ["LinkedIn"],
      dolores: ["Un *dolor*"],
      detallePilares: [
        { nombre: "Tutelas", descripcion: "derechos de petición" },
        { nombre: "Procesos", descripcion: "" },
      ],
    });
  });
});
