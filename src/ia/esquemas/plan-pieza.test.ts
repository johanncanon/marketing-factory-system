import { describe, expect, it } from "vitest";
import { esquemaMuestra, esquemaPieza } from "./plan-pieza";
import { vozTonoMarcaEjemplo } from "./plan-pieza.ejemplo";

// RN-49: la muestra trae la voz y tono de marca y una pieza por fila pedida.
const pieza = {
  fila: 1,
  gancho: "Gancho",
  cuerpo: "Cuerpo",
  cta: "Escríbanos",
  hashtags: [],
  formato: { tipo: "TEXTO" as const },
};

describe("esquemaMuestra", () => {
  it("RN-49: acepta una muestra con su voz y tono de marca completa", () => {
    expect(esquemaMuestra.safeParse({ vozTonoMarca: vozTonoMarcaEjemplo(), piezas: [pieza] }).success).toBe(true);
  });

  it('RN-49: acepta campos de la voz y tono de marca que dicen "sin dato" con el origen vacío', () => {
    const vozTonoMarca = { ...vozTonoMarcaEjemplo(), ritmo: { texto: "sin dato", origen: [] } };
    expect(esquemaMuestra.safeParse({ vozTonoMarca, piezas: [pieza] }).success).toBe(true);
  });

  it("RN-49: una muestra sin voz y tono de marca ya no se lee", () => {
    expect(esquemaMuestra.safeParse({ piezas: [pieza] }).success).toBe(false);
  });

  it("RN-49: la personalidad tiene de 3 a 4 pares", () => {
    const base = vozTonoMarcaEjemplo();
    const par = base.personalidad[0];
    const con = (n: number) => ({ vozTonoMarca: { ...base, personalidad: Array(n).fill(par) }, piezas: [pieza] });
    expect(esquemaMuestra.safeParse(con(2)).success).toBe(false);
    expect(esquemaMuestra.safeParse(con(4)).success).toBe(true);
    expect(esquemaMuestra.safeParse(con(5)).success).toBe(false);
  });

  it("RN-49: la posición en cada eje de tono va de 1 a 5", () => {
    const base = vozTonoMarcaEjemplo();
    const con = (posicion: number) => ({
      vozTonoMarca: { ...base, ejesTono: { ...base.ejesTono, formalCasual: { ...base.ejesTono.formalCasual, posicion } } },
      piezas: [pieza],
    });
    expect(esquemaMuestra.safeParse(con(0)).success).toBe(false);
    expect(esquemaMuestra.safeParse(con(5)).success).toBe(true);
    expect(esquemaMuestra.safeParse(con(6)).success).toBe(false);
  });
});

describe("esquemaPieza", () => {
  // Zod ignora la clave "fila", que no es de la pieza.
  const comun = pieza;

  it("RN-51: una pieza sin idea central es válida", () => {
    expect(esquemaPieza.safeParse(comun).success).toBe(true);
  });

  it("RN-51: una pieza guardada con idea central se sigue leyendo y el campo se ignora", () => {
    const r = esquemaPieza.safeParse({ ...comun, ideaCentral: "Idea" });
    expect(r.success).toBe(true);
    expect(r.data).not.toHaveProperty("ideaCentral");
  });

  it("RN-51 y RN-63: IMAGEN lleva titular, apoyo y descripción visual; entra PAGINA", () => {
    const imagen = { tipo: "IMAGEN", titular: "T", apoyo: "A", descripcionVisual: "Una taza. Luz cálida." };
    const pagina = { tipo: "PAGINA", titular: "T", subtitulo: "S", secciones: ["Uno", "Dos", "Tres"] };
    expect(esquemaPieza.safeParse({ ...comun, formato: imagen }).success).toBe(true);
    expect(esquemaPieza.safeParse({ ...comun, formato: pagina }).success).toBe(true);
  });

  it("RN-43 y RN-63: una pieza con el formato de antes ya no se lee", () => {
    const imagenVieja = { tipo: "IMAGEN", textoEnImagen: "Texto" };
    const videoViejo = { tipo: "VIDEO", escenas: ["Se ve la taza y se dice hola"], duracionSegundos: 30 };
    expect(esquemaPieza.safeParse({ ...comun, formato: imagenVieja }).success).toBe(false);
    expect(esquemaPieza.safeParse({ ...comun, formato: videoViejo }).success).toBe(false);
  });
});
