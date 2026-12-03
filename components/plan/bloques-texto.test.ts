import { describe, expect, it } from "vitest";
import { bloquesDeTexto, frasesDeTexto, partesConCitas } from "./bloques-texto";

// Rebanada 7: textos reales de Software Factory (fila 33 y muestra fila 53).
const fila33 =
  "Texto para la página Conózcame, con foto del dueño como apoyo. Presentación: quien escribe es la persona que hará el trabajo, no un equipo comercial intermedio. Qué se hace: actualizo sistemas antiguos; saco la lógica de negocio del monolito y la paso a microservicios. Por qué esta forma de trabajar: le explico cuándo un sistema ya no escala. Qué puede esperar: trato cercano y directo. Cierre: invitar a leer la página completa.";

const muestra53 = `Introducción: muchos responsables técnicos temen que una migración deje el sistema caído. Este diagrama muestra cómo se evita ese error: avanzando por etapas, no de golpe.

Qué muestra el diagrama, de izquierda a derecha:
1. El sistema actual, el monolito, con todo en un bloque.
2. Se identifica la lógica de negocio que conviene separar primero.
3. Esa parte pasa a un microservicio.

Aclaración útil: no todo sistema necesita pasar por todas las etapas.`;

describe("bloquesDeTexto", () => {
  it("rebanada 7: separa las secciones con etiqueta y deja la entrada como párrafo", () => {
    const bloques = bloquesDeTexto(fila33);
    expect(bloques.map((b) => b.etiqueta)).toEqual([
      undefined,
      "Presentación",
      "Qué se hace",
      "Por qué esta forma de trabajar",
      "Qué puede esperar",
      "Cierre",
    ]);
    expect(bloques[0]).toEqual({ tipo: "parrafo", texto: "Texto para la página Conózcame, con foto del dueño como apoyo." });
    expect(bloques[2]).toMatchObject({ tipo: "parrafo", texto: expect.stringContaining("actualizo sistemas antiguos;") });
  });

  it("rebanada 7: una lista numerada toma como título la línea que termina en dos puntos", () => {
    const bloques = bloquesDeTexto(muestra53);
    expect(bloques.map((b) => [b.tipo, b.etiqueta])).toEqual([
      ["parrafo", "Introducción"],
      ["lista", "Qué muestra el diagrama, de izquierda a derecha"],
      ["parrafo", "Aclaración útil"],
    ]);
    // Una frase larga con dos puntos no es una etiqueta.
    expect(bloques[0]).toMatchObject({ texto: expect.stringContaining("Este diagrama muestra cómo se evita ese error: avanzando") });
    expect(bloques[1]).toMatchObject({ ordenada: true, items: expect.arrayContaining(["Esa parte pasa a un microservicio."]) });
  });

  it("rebanada 7: un texto sin estructura queda como párrafos", () => {
    expect(bloquesDeTexto("Primer párrafo sin etiquetas.\n\nSegundo párrafo.")).toEqual([
      { tipo: "parrafo", texto: "Primer párrafo sin etiquetas." },
      { tipo: "parrafo", texto: "Segundo párrafo." },
    ]);
  });

  it("rebanada 7: una sección con varias ideas separadas por punto y coma se vuelve lista", () => {
    expect(bloquesDeTexto("Dolores: el sistema es lento; nadie lo entiende; cambiarlo da miedo.")).toEqual([
      {
        tipo: "lista",
        ordenada: false,
        etiqueta: "Dolores",
        items: ["el sistema es lento", "nadie lo entiende", "cambiarlo da miedo"],
      },
    ]);
  });

  it("rebanada 7: reconoce viñetas con guion", () => {
    expect(bloquesDeTexto("- uno\n- dos")).toEqual([{ tipo: "lista", ordenada: false, etiqueta: undefined, items: ["uno", "dos"] }]);
  });
});

describe("partesConCitas", () => {
  it("rebanada 7: marca las frases entre comillas", () => {
    expect(partesConCitas('El equipo respondió: "hay que revisar todo".')).toEqual([
      { texto: "El equipo respondió: ", cita: false },
      { texto: "hay que revisar todo", cita: true },
      { texto: ".", cita: false },
    ]);
  });
});

// Rebanada 8: textos reales de la voz y tono de marca de Software Factory.
const tecnicismos =
  'Se nombra el término del oficio y en la misma frase se dice qué significa. Ejemplo: "Su sistema es un monolito: todo está en una sola pieza. Por eso cambiar una parte afecta a las demás." Con startups se usa el término preciso (microservicios, escalar).';

describe("frasesDeTexto", () => {
  it("rebanada 8: separa cada frase sin cortar dentro de una cita", () => {
    expect(frasesDeTexto(tecnicismos)).toEqual([
      { tipo: "frase", texto: "Se nombra el término del oficio y en la misma frase se dice qué significa." },
      {
        tipo: "frase",
        etiqueta: "Ejemplo",
        texto: '"Su sistema es un monolito: todo está en una sola pieza. Por eso cambiar una parte afecta a las demás."',
      },
      { tipo: "frase", texto: "Con startups se usa el término preciso (microservicios, escalar)." },
    ]);
  });

  it("rebanada 8: respeta los numerales en línea como lista", () => {
    expect(frasesDeTexto("Tres reglas: 1. Frases cortas. 2. Un párrafo por idea. 3. Sin jerga.")).toEqual([
      { tipo: "lista", etiqueta: "Tres reglas", items: ["Frases cortas.", "Un párrafo por idea.", "Sin jerga."] },
    ]);
  });

  it("rebanada 8: no toma como etiqueta un texto largo antes de los dos puntos", () => {
    const frase = "Salen de la operación diaria de un negocio que crece: más clientes y más uso.";
    expect(frasesDeTexto(frase)).toEqual([{ tipo: "frase", texto: frase }]);
  });

  it("rebanada 8: un texto vacío no da frases", () => {
    expect(frasesDeTexto("   ")).toEqual([]);
  });
});
