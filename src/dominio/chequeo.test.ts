import { describe, expect, it } from "vitest";
import { chequearEstructura, estadoTrasChequeo, piezasPorRevisar, resultadoChequeo } from "./chequeo";

// RN-51: la pieza no trae idea central.
const base = {
  gancho: "¿Tu café sabe a quemado?",
  cuerpo: "Cuerpo",
  cta: "Escríbenos",
  hashtags: ["#cafe", "#tueste"],
  formato: { tipo: "TEXTO" },
};

describe("chequearEstructura", () => {
  it("RN-51 y RN-52: una pieza completa no tiene problemas", () => {
    expect(chequearEstructura(base)).toEqual([]);
    expect(chequearEstructura({ ...base, formato: { tipo: "CARRUSEL", diapositivas: ["Uno", "Dos"] } })).toEqual([]);
    expect(
      chequearEstructura({
        ...base,
        formato: { tipo: "BLOG", titulo: "T", metaDescripcion: "M", palabrasClave: ["café"], subtitulos: ["S"] },
      }),
    ).toEqual([]);
    expect(
      chequearEstructura({ ...base, formato: { tipo: "IMAGEN", titular: "T", apoyo: "A", descripcionVisual: "Una taza." } }),
    ).toEqual([]);
    expect(
      chequearEstructura({ ...base, formato: { tipo: "PAGINA", titular: "T", subtitulo: "S", secciones: ["Uno", "Dos"] } }),
    ).toEqual([]);
    expect(
      chequearEstructura({
        ...base,
        formato: { tipo: "VIDEO", escenas: [{ seVe: "La fila", seDice: "¿Otra vez tarde?" }], duracionSegundos: 30 },
      }),
    ).toEqual([]);
  });

  it("RN-51: no revisa una idea central: la pieza ya no la trae", () => {
    expect(chequearEstructura(base).some((x) => x.includes("idea central"))).toBe(false);
  });

  it("RN-51: una pieza sin hashtags es válida (hay canales que no los usan)", () => {
    expect(chequearEstructura({ ...base, hashtags: [] })).toEqual([]);
  });

  it("RN-52: rechaza partes vacías, hashtags mal escritos y campos del tipo vacíos", () => {
    expect(
      chequearEstructura({
        ...base,
        gancho: "  ",
        hashtags: ["cafe", "#buen cafe"],
        formato: {
          tipo: "VIDEO",
          escenas: [
            { seVe: "La fila", seDice: "¿Otra vez tarde?" },
            { seVe: "La taza", seDice: " " },
          ],
          duracionSegundos: 0,
        },
      }),
    ).toEqual([
      "El gancho está vacío.",
      'El hashtag "cafe" debe empezar con # y no tener espacios.',
      'El hashtag "#buen cafe" debe empezar con # y no tener espacios.',
      "El campo escenas del formato VIDEO tiene elementos vacíos.",
      "La duración del video debe ser mayor que 0.",
    ]);
  });

  it("RN-51: rechaza un campo propio que falta o un tipo desconocido", () => {
    expect(chequearEstructura({ ...base, formato: { tipo: "CORREO", asunto: "Hola" } })).toEqual([
      "Falta el campo preencabezado del formato CORREO.",
    ]);
    expect(chequearEstructura({ ...base, formato: { tipo: "PODCAST" } })).toEqual([
      "El tipo de formato PODCAST no existe.",
    ]);
  });
});

describe("resultadoChequeo", () => {
  const bien = { hablaASuPersona: true, correspondeASuEtapa: true, afirmacionesSinRespaldo: [], comentario: "Bien" };

  it("RN-52: aprueba cuando pasan la estructura y el contenido", () => {
    expect(resultadoChequeo([], bien)).toEqual({ aprobado: true, problemas: [] });
  });

  it("RN-52: reúne los problemas de estructura y de contenido, con el comentario", () => {
    expect(
      resultadoChequeo(["El gancho está vacío."], {
        hablaASuPersona: false,
        correspondeASuEtapa: false,
        afirmacionesSinRespaldo: ["Envío gratis"],
        comentario: "Pide comprar en Alcance.",
      }),
    ).toEqual({
      aprobado: false,
      problemas: [
        "El gancho está vacío.",
        "No le habla a su buyer persona.",
        "No corresponde a su etapa.",
        "Afirma algo que no está respaldado: Envío gratis.",
        "Comentario del revisor: Pide comprar en Alcance.",
      ],
    });
  });

  it("RN-52: un problema de estructura basta para no aprobar", () => {
    expect(resultadoChequeo(["El CTA está vacío."], bien).aprobado).toBe(false);
  });
});

describe("estadoTrasChequeo", () => {
  it("RN-53: una pieza que pasa queda aprobada, aunque se haya reescrito", () => {
    expect(estadoTrasChequeo(true, 0)).toBe("APROBADA");
    expect(estadoTrasChequeo(true, 1)).toBe("APROBADA");
  });

  it("RN-53: si falla por primera vez, se reescribe", () => {
    expect(estadoTrasChequeo(false, 0)).toBe("REESCRIBIR");
  });

  it("RN-53: si vuelve a fallar tras un intento, queda para revisión humana", () => {
    expect(estadoTrasChequeo(false, 1)).toBe("REVISION_HUMANA");
    expect(estadoTrasChequeo(false, 2)).toBe("REVISION_HUMANA");
  });
});

describe("piezasPorRevisar", () => {
  const piezas = [
    { indiceFila: 0, mes: 1, estado: "REDACTADA" as const },
    { indiceFila: 1, mes: 1, estado: "APROBADA" as const },
    { indiceFila: 2, mes: 1, estado: "DESACTUALIZADA" as const },
    { indiceFila: 3, mes: 2, estado: "REDACTADA" as const },
    { indiceFila: 4, mes: 1, estado: "REVISION_HUMANA" as const },
  ];

  it("RN-52: se revisan solo las piezas redactadas del mes", () => {
    expect(piezasPorRevisar(piezas, 1)).toEqual([0]);
    expect(piezasPorRevisar(piezas, 2)).toEqual([3]);
  });

  it("RN-52: un mes sin piezas redactadas no tiene nada por revisar", () => {
    expect(piezasPorRevisar(piezas, 3)).toEqual([]);
  });
});
