import { describe, expect, it } from "vitest";
import {
  bloquesDeTexto,
  formaDelTexto,
  frasesDeTexto,
  mayuscula,
  partesConCitas,
  partirUltimaPalabra,
  etiquetaDeVineta,
  type BloqueForma,
} from "./bloques-texto";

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

describe("formaDelTexto", () => {
  const lineas = (texto: string, titulos: string[] = []) =>
    texto.split("\n").map((t) => ({ texto: t, esTitulo: titulos.includes(t) }));
  // Todos los caracteres visibles de los bloques, en orden.
  const caracteres = (bloques: BloqueForma[]) =>
    bloques
      .map((b) =>
        b.tipo === "titulo"
          ? b.texto
          : b.tipo === "parrafo"
            ? b.lineas.join("")
            : b.items.map((i) => i.marcador + i.texto + i.continuacion.join("")).join(""),
      )
      .join("")
      .replace(/\s/g, "");

  // Texto real de Software Factory (pieza N° 1).
  const cuerpo =
    "Esperar parece normal.\n\nEn el diagrama dibujé cuatro señales que suelen aparecer juntas:\n1. Se pone lento.\n2. Un cambio rompe algo.\n\nRevise las señales con calma.";

  it("RN-61: la lista lleva sus marcadores tal cual y la frase que termina en dos puntos es su entrada", () => {
    expect(formaDelTexto(lineas(cuerpo))).toEqual([
      { tipo: "parrafo", lineas: ["Esperar parece normal."], entrada: false },
      { tipo: "parrafo", lineas: ["En el diagrama dibujé cuatro señales que suelen aparecer juntas:"], entrada: true },
      {
        tipo: "lista",
        ordenada: true,
        items: [
          { marcador: "1.", texto: "Se pone lento.", continuacion: [] },
          { marcador: "2.", texto: "Un cambio rompe algo.", continuacion: [] },
        ],
      },
      { tipo: "parrafo", lineas: ["Revise las señales con calma."], entrada: false },
    ]);
  });

  it("RN-61: en un video, lo que se dice es la continuación de su escena", () => {
    expect(formaDelTexto(lineas("1. Se ve: La fila\nSe dice: ¿Otra vez?\n2. Se ve: La taza"))).toEqual([
      {
        tipo: "lista",
        ordenada: true,
        items: [
          { marcador: "1.", texto: "Se ve: La fila", continuacion: ["Se dice: ¿Otra vez?"] },
          { marcador: "2.", texto: "Se ve: La taza", continuacion: [] },
        ],
      },
    ]);
  });

  it("RN-61: los títulos de un blog van solos y una viñeta hace una lista sin orden", () => {
    const bloques = formaDelTexto(lineas("Intro\n## Por qué falla\n- Uno\n• Dos", ["## Por qué falla"]));
    expect(bloques.map((b) => b.tipo)).toEqual(["parrafo", "titulo", "lista"]);
    expect(bloques[2]).toMatchObject({ ordenada: false, items: [{ marcador: "-" }, { marcador: "•" }] });
  });

  it("RN-61: un texto sin estructura queda en un párrafo, con sus saltos de línea", () => {
    expect(formaDelTexto(lineas("Una línea\notra línea"))).toEqual([
      { tipo: "parrafo", lineas: ["Una línea", "otra línea"], entrada: false },
    ]);
    expect(formaDelTexto(lineas(""))).toEqual([]);
  });

  it("RN-61: no se pierde ningún carácter del texto", () => {
    const texto = `${cuerpo}\n\n## Título\n3) Tres\nsigue\n- viñeta`;
    expect(caracteres(formaDelTexto(lineas(texto, ["## Título"])))).toBe(texto.replace(/\s/g, ""));
  });
});

describe("etiquetaDeVineta (ficha del proyecto)", () => {
  it("separa la etiqueta corta del valor", () => {
    expect(etiquetaDeVineta("Plazo: ver resultados entre 6 y 8 meses.")).toEqual({
      etiqueta: "Plazo",
      valor: "ver resultados entre 6 y 8 meses.",
    });
    expect(etiquetaDeVineta('Tono de la marca: "Experto pero cercano".').etiqueta).toBe("Tono de la marca");
  });

  it("no toma como etiqueta una frase con punto antes de los dos puntos", () => {
    const texto = 'El negocio todavía no vende. El dueño dijo: "aun no, voy a empezar".';
    expect(etiquetaDeVineta(texto)).toEqual({ etiqueta: null, valor: texto });
  });

  it("no toma etiquetas largas, horas ni textos sin dos puntos", () => {
    const larga = "Propuesta de valor frente a las empresas grandes de software: el dueño no sabe.";
    expect(etiquetaDeVineta(larga).etiqueta).toBeNull();
    expect(etiquetaDeVineta("10: la hora de la reunión").etiqueta).toBeNull();
    expect(etiquetaDeVineta("Recibe 0 mensajes al mes.").etiqueta).toBeNull();
  });

  it("muestra la primera letra en mayúscula sin cambiar el resto", () => {
    expect(mayuscula("se le elegirá por explicar")).toBe("Se le elegirá por explicar");
    expect(mayuscula("")).toBe("");
  });
});

describe("partirUltimaPalabra (voz y tono)", () => {
  it("separa la última palabra con su puntuación y conserva el espacio anterior", () => {
    expect(partirUltimaPalabra("El dueño no pidió humor.")).toEqual({ inicio: "El dueño no pidió ", ultima: "humor." });
    expect(partirUltimaPalabra('sonar "experto pero cercano".  ')).toEqual({ inicio: 'sonar "experto pero ', ultima: 'cercano".' });
  });

  it("con una sola palabra o texto vacío, todo va en la última", () => {
    expect(partirUltimaPalabra("experto")).toEqual({ inicio: "", ultima: "experto" });
    expect(partirUltimaPalabra("")).toEqual({ inicio: "", ultima: "" });
  });

  it("no pega una palabra de más de 24 caracteres, para que se pueda cortar", () => {
    const texto = "Más en https://ejemplo.com/una-ruta-muy-larga";
    expect(partirUltimaPalabra(texto)).toEqual({ inicio: texto, ultima: "" });
  });
});
