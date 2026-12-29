// RN-60: el libro se arma con ExcelJS y se relee para comprobarlo, sin red
// ni base de datos.
import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { queSeBuscaEjemplo } from "@/src/ia/esquemas/plan-embudo.ejemplo";
import { vozTonoMarcaEjemplo } from "@/src/ia/esquemas/plan-pieza.ejemplo";
import { etapasRace } from "@/src/config/etapas-race";
import { armarLibro, type DatosExcel } from "./libro";

const fila = {
  semana: 2,
  etapa: "ALCANCE" as const,
  pilar: "Procesos",
  persona: "El dueño que crece",
  dolor: "Retrasos en cada entrega",
  escena: "Un viernes, con el cliente esperando la versión prometida",
  canal: "LinkedIn",
  formato: "Carrusel",
  tipo: "CARRUSEL" as const,
  intencion: "EDUCAR" as const,
  formula: "PAS" as const,
  tema: "Cómo entregamos en 6 semanas",
  objetivo: "Que nos conozca",
  llamadoAccion: "Guarda el carrusel",
};

// RN-61: la fila de una pieza trae su N° y su día, que calcula el servicio.
const filaPieza = { ...fila, numero: 1, dia: "Lun 8-feb" };

const pieza = {
  gancho: "¿6 semanas? Sí.",
  cuerpo: "Así lo hacemos.",
  cta: "Escríbenos",
  hashtags: ["#software"],
  formato: { tipo: "CARRUSEL" as const, diapositivas: ["Uno", "Dos"] },
};

const etapa = {
  etapa: "ALCANCE" as const,
  semanaInicio: 1,
  semanaFin: 26,
  peso: 40,
  queSeBusca: queSeBuscaEjemplo(),
  dolores: ["Retrasos en cada entrega"],
  pilares: ["Procesos"],
  indicador: { nombre: "Alcance", meta: "1000", herramienta: "LinkedIn", frecuenciaRevision: "Mensual" },
};

const datos: DatosExcel = {
  ficha: {
    secciones: {
      situacion: ["Fábrica de software"],
      objetivos: ["Más clientes"],
      estrategia: ["Pymes"],
      tactica: ["LinkedIn"],
      accion: ["Febrero"],
      control: ["Mensual"],
    },
    supuestos: [],
    pendientes: ["Presupuesto"],
    pilares: ["Procesos"],
    canales: ["LinkedIn"],
    formatos: ["Carrusel"],
    dolores: ["Retrasos en cada entrega", "Sobrecostos", "Proveedores que no responden", "Miedo a perder datos"],
  },
  propositos: [{ fase: "Situación", texto: "Entender el negocio" }],
  personas: [
    {
      nombre: "El dueño que crece",
      perfil: "Pyme",
      disparador: "Cuando empiezan los exámenes",
      necesidades: ["Software"],
      dolores: ["Retrasos en cada entrega"],
      objeciones: ["Precio"],
      criteriosDecision: ["Cercanía"],
      canales: ["LinkedIn"],
      tono: "Directo",
    },
  ],
  vozTonoMarca: null,
  etapas: [etapa],
  // RN-47: el N° y el día los calcula el servicio.
  calendario: [{ ...fila, numero: 5, dia: "Mar 9-feb" }],
  // Todas las etapas aprobadas: el calendario no lleva aviso.
  etapasCalendario: { incluidas: ["ALCANCE"], pendientes: [] },
  muestra: [{ fila: filaPieza, pieza }],
  piezas: [{ fila: filaPieza, pieza }],
};

async function releer(bytes: Uint8Array) {
  const libro = new ExcelJS.Workbook();
  await libro.xlsx.load(bytes.buffer as ArrayBuffer);
  return libro;
}

// Valores de una fila como texto, desde la columna 1.
function valores(hoja: ExcelJS.Worksheet, n: number): string[] {
  const v = hoja.getRow(n).values as unknown[];
  return v.slice(1).map((x) => String(x ?? ""));
}

describe("armarLibro", () => {
  it("RN-62: Esencial trae solo sus 4 hojas, en orden", async () => {
    const libro = await releer(await armarLibro(datos, ["FICHA", "PERSONAS", "EMBUDO", "CONTROL"]));
    expect(libro.worksheets.map((h) => h.name)).toEqual(["Ficha", "Buyer personas", "Embudo", "Control"]);
    expect(valores(libro.getWorksheet("Control")!, 2)).toEqual(["Alcance", "Alcance", "1000", "LinkedIn", "Mensual"]);
  });

  it("RN-62: la ficha trae los propósitos refinados", async () => {
    const libro = await releer(await armarLibro(datos, ["FICHA"]));
    const textos = libro.getWorksheet("Ficha")!.getSheetValues().flat().map(String);
    expect(textos).toContain("Propósitos refinados");
    expect(textos).toContain("Entender el negocio");
  });

  it("RN-44: la hoja Ficha trae viñetas, pilares y canales sin marcas; los dolores, tal cual", async () => {
    const conFormato = {
      ...datos,
      ficha: {
        ...datos.ficha,
        secciones: { ...datos.ficha.secciones, estrategia: ["El tono es *cercano* y _claro_"] },
        pendientes: ["*Presupuesto* del mes"],
        pilares: ["*Procesos* claros"],
        canales: ["_LinkedIn_"],
        dolores: ["Un *dolor* exacto", ...datos.ficha.dolores.slice(1)],
      },
    };
    const libro = await releer(await armarLibro(conFormato, ["FICHA"]));
    const textos = libro.getWorksheet("Ficha")!.getSheetValues().flat().map(String);
    expect(textos).toContain("El tono es cercano y claro");
    expect(textos).toContain("Presupuesto del mes");
    expect(textos).toContain("Procesos claros");
    expect(textos).toContain("LinkedIn");
    // Los dolores no llevan formato: van tal cual.
    expect(textos.some((x) => x.startsWith("Un *dolor* exacto"))).toBe(true);
    expect(textos.some((x) => x.includes("*cercano*") || x.includes("_claro_") || x.includes("*Procesos*"))).toBe(false);
  });

  it("RN-64: la ficha, las buyer personas y el embudo traen los dolores", async () => {
    const libro = await releer(await armarLibro(datos, ["FICHA", "PERSONAS", "EMBUDO"]));
    const textos = (nombre: string) => libro.getWorksheet(nombre)!.getSheetValues().flat().map(String);
    expect(textos("Ficha")).toContain("Retrasos en cada entrega\nSobrecostos\nProveedores que no responden\nMiedo a perder datos");
    expect(textos("Buyer personas")).toContain("Retrasos en cada entrega");
    const embudo = libro.getWorksheet("Embudo")!;
    expect(valores(embudo, 1)[5]).toBe("Dolores que ataca");
    expect(valores(embudo, 2)[5]).toBe("Retrasos en cada entrega");
  });

  it("RN-61: la hoja Calendario trae sus 13 columnas en orden, con la hora vacía y el tipo con su formato", async () => {
    const libro = await releer(await armarLibro(datos, ["CALENDARIO"]));
    const hoja = libro.getWorksheet("Calendario")!;
    expect(valores(hoja, 1)).toEqual([
      "N°",
      "Día",
      "Hora",
      "Red",
      "Tipo",
      "Etapa",
      "Intención",
      "Fórmula",
      "Pilar",
      "Buyer persona",
      "Dolor",
      "Tema",
      "CTA",
    ]);
    expect(valores(hoja, 2)).toEqual([
      "5",
      "Mar 9-feb",
      "",
      "LinkedIn",
      "Carrusel (Carrusel)",
      "Alcance",
      "Educar",
      "PAS",
      "Procesos",
      "El dueño que crece",
      "Retrasos en cada entrega",
      "Cómo entregamos en 6 semanas",
      "Guarda el carrusel",
    ]);
  });

  it("RN-62 y RN-66: con etapas pendientes, la primera fila del calendario las avisa y el encabezado baja a la 2", async () => {
    const conPendientes = {
      ...datos,
      etapasCalendario: { incluidas: ["ALCANCE" as const], pendientes: ["INTERACCION" as const, "CONVERSION" as const] },
    };
    const libro = await releer(await armarLibro(conPendientes, ["CALENDARIO"]));
    const hoja = libro.getWorksheet("Calendario")!;
    expect(hoja.getCell("A1").value).toBe(
      "Incluye: Alcance. Pendientes: Interacción y Conversión (se agregan al aprobar su tramo).",
    );
    expect(valores(hoja, 2).slice(0, 3)).toEqual(["N°", "Día", "Hora"]);
    expect(hoja.getCell("A3").value).toBe(5);
    expect(hoja.views[0]).toMatchObject({ state: "frozen", ySplit: 2 });
    expect(hoja.pageSetup.printTitlesRow).toBe("2:2");
    const fondoAlcance = `FF${etapasRace.ALCANCE.fondo.slice(1).toUpperCase()}`;
    expect(hoja.getCell("F3").fill).toMatchObject({ fgColor: { argb: fondoAlcance } });
  });

  it("RN-62 y RN-67: la guía del calendario explica las 4 intenciones y las 4 fórmulas", async () => {
    const libro = await releer(await armarLibro(datos, ["GUIA_CALENDARIO", "CALENDARIO"]));
    expect(libro.worksheets.map((h) => h.name)).toEqual(["Guía del calendario", "Calendario"]);
    const textos = libro.getWorksheet("Guía del calendario")!.getSheetValues().flat().map(String);
    expect(textos).toContain("Intención: qué busca provocar la pieza en quien la ve.");
    expect(textos).toContain("Fórmula: el orden en que la pieza presenta sus ideas.");
    for (const nombre of ["Entretener", "Educar", "Inspirar", "Convencer", "PAS", "BAB", "AIDA", "FAB"]) {
      expect(textos).toContain(nombre);
    }
    expect(textos).toContain("Emocional: atrapa y se comparte, sin vender.");
    expect(textos).toContain("problema → agitación → solución.");
  });

  it("RN-62: la hoja de voz y tono de marca trae personalidad, ejes y ajuste por buyer persona", async () => {
    const libro = await releer(
      await armarLibro({ ...datos, vozTonoMarca: vozTonoMarcaEjemplo(["El dueño que crece"]) }, ["PERSONAS", "VOZ_TONO_MARCA"]),
    );
    expect(libro.worksheets.map((h) => h.name)).toEqual(["Buyer personas", "Voz y tono de marca"]);
    const textos = libro.getWorksheet("Voz y tono de marca")!.getSheetValues().flat().map(String);
    expect(textos).toContain("Es Experta; no es Académica.\nEs Cercana; no es Confianzuda.\nEs Sobria; no es Fría.");
    expect(textos).toContain("2 de 5. Habla claro y sin rodeos");
    expect(textos).toContain("El dueño que crece");
    expect(textos).toContain('"soluciones a la medida"\n"se lo explico sencillo"');
  });

  it("RN-61: el calendario no trae el brief (escena y objetivo), el indicador, la semana ni el formato aparte", async () => {
    const libro = await releer(await armarLibro(datos, ["CALENDARIO"]));
    const titulos = valores(libro.getWorksheet("Calendario")!, 1);
    for (const sale of ["Escena", "Objetivo", "Indicador", "Semana", "Formato"]) expect(titulos).not.toContain(sale);
    const textos = libro.getWorksheet("Calendario")!.getSheetValues().flat().map(String);
    expect(textos).not.toContain("Un viernes, con el cliente esperando la versión prometida");
  });

  const titulosPieza = [
    "N°",
    "Día",
    "Red",
    "Tipo",
    "Gancho",
    "Cuerpo",
    "CTA",
    "Hashtags",
    "Titular",
    "Apoyo",
    "Descripción visual",
    "Diapositivas o escenas",
    "Duración (s)",
    "Título o asunto",
    "Meta descripción, preencabezado o subtítulo",
    "Palabras clave",
  ];

  it("RN-61: las hojas Piezas y Muestra traen la fila de grupos y sus 16 columnas en orden, cada campo en su celda", async () => {
    const libro = await releer(await armarLibro(datos, ["PIEZAS", "MUESTRA"]));
    for (const nombre of ["Piezas", "Muestra"]) {
      const hoja = libro.getWorksheet(nombre)!;
      expect([hoja.getCell("A1").value ?? "", hoja.getCell("E1").value, hoja.getCell("I1").value, hoja.getCell("N1").value]).toEqual([
        "",
        "Texto para publicar",
        "Para el diseño",
        "Blog, correo o página",
      ]);
      expect(valores(hoja, 2)).toEqual(titulosPieza);
      expect(valores(hoja, 3)).toEqual([
        "1",
        "Lun 8-feb",
        "LinkedIn",
        "Carrusel (Carrusel)",
        "¿6 semanas? Sí.",
        "Así lo hacemos.",
        "Escríbenos",
        "#software",
        "",
        "",
        "",
        "1. Uno\n2. Dos",
        "",
        "",
        "",
        "",
      ]);
    }
  });

  it("RN-61: las hojas Piezas y Muestra no traen semana, etapa, buyer persona, formato, idea central, origen, estado ni chequeo", async () => {
    const libro = await releer(await armarLibro(datos, ["PIEZAS", "MUESTRA"]));
    for (const nombre of ["Piezas", "Muestra"]) {
      const titulos = valores(libro.getWorksheet(nombre)!, 2);
      for (const sale of ["Semana", "Etapa", "Buyer persona", "Formato", "Idea central", "Origen", "Estado", "Chequeo"]) {
        expect(titulos).not.toContain(sale);
      }
    }
  });

  it("RN-61: la imagen va en Para el diseño; el titular y el subtítulo de una página, en Blog, correo o página", async () => {
    const imagen = {
      ...pieza,
      formato: {
        tipo: "IMAGEN" as const,
        titular: "Entregas sin sorpresas",
        apoyo: "Avances cada semana",
        descripcionVisual: "Un tablero con tareas. Estilo limpio.",
      },
    };
    const pagina = {
      ...pieza,
      hashtags: [],
      formato: { tipo: "PAGINA" as const, titular: "Software a tiempo", subtitulo: "Sin sorpresas", secciones: ["Uno"] },
    };
    const muestra = [
      { fila: filaPieza, pieza: imagen },
      { fila: { ...filaPieza, numero: 2 }, pieza: pagina },
    ];
    const libro = await releer(await armarLibro({ ...datos, muestra }, ["MUESTRA"]));
    const hoja = libro.getWorksheet("Muestra")!;
    const enColumna = (n: number, titulo: string) => valores(hoja, n)[titulosPieza.indexOf(titulo)];
    expect(enColumna(3, "Titular")).toBe("Entregas sin sorpresas");
    expect(enColumna(3, "Apoyo")).toBe("Avances cada semana");
    expect(enColumna(3, "Descripción visual")).toBe("Un tablero con tareas. Estilo limpio.");
    expect(enColumna(3, "Título o asunto")).toBe("");
    expect(enColumna(4, "Titular")).toBe("");
    expect(enColumna(4, "Título o asunto")).toBe("Software a tiempo");
    expect(enColumna(4, "Meta descripción, preencabezado o subtítulo")).toBe("Sin sorpresas");
  });

  it("RN-61: cada grupo tiene su color; el encabezado queda congelado y se imprime con la fila de grupos", async () => {
    const libro = await releer(await armarLibro(datos, ["PIEZAS"]));
    const hoja = libro.getWorksheet("Piezas")!;
    const color = (celda: string) => (hoja.getCell(celda).fill as ExcelJS.FillPattern).fgColor?.argb;
    expect(new Set([color("A1"), color("E1"), color("I1"), color("N1")]).size).toBe(4);
    expect(color("H1")).toBe(color("E1"));
    expect(hoja.getCell("A2").fill).toMatchObject({ fgColor: { argb: "FF24573F" } });
    expect(hoja.views[0]).toMatchObject({ state: "frozen", ySplit: 2 });
    expect(hoja.pageSetup.printTitlesRow).toBe("1:2");
  });

  // Rebanada 7: estilo y listo para imprimir. No cambia qué datos van (RN-60).
  it("rebanada 7: las tablas llevan encabezado con color, congelado y bordes", async () => {
    const libro = await releer(await armarLibro(datos, ["CALENDARIO"]));
    const hoja = libro.getWorksheet("Calendario")!;
    const encabezado = hoja.getCell("A1");
    expect(encabezado.fill).toMatchObject({ type: "pattern", pattern: "solid", fgColor: { argb: "FF24573F" } });
    expect(encabezado.font?.bold).toBe(true);
    expect(hoja.views[0]).toMatchObject({ state: "frozen", ySplit: 1 });
    expect(hoja.getCell("A2").border?.top?.style).toBe("thin");
  });

  it("rebanada 7: cada etapa RACE lleva el mismo color que en la pantalla", async () => {
    const libro = await releer(await armarLibro(datos, ["FICHA", "PERSONAS", "EMBUDO", "CONTROL", "CALENDARIO", "PIEZAS"]));
    const fondoAlcance = `FF${etapasRace.ALCANCE.fondo.slice(1).toUpperCase()}`;
    for (const [nombre, celda] of [
      ["Embudo", "A2"],
      ["Control", "A2"],
      ["Calendario", "F2"],
    ] as const) {
      expect(libro.getWorksheet(nombre)!.getCell(celda).fill).toMatchObject({ fgColor: { argb: fondoAlcance } });
    }
  });

  it("rebanada 7: todas las hojas se imprimen en horizontal, ajustadas al ancho", async () => {
    const libro = await releer(await armarLibro(datos, ["FICHA", "PERSONAS", "EMBUDO", "CONTROL", "CALENDARIO", "PIEZAS"]));
    for (const hoja of libro.worksheets) {
      expect(hoja.pageSetup).toMatchObject({ orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 });
    }
    expect(libro.getWorksheet("Calendario")!.pageSetup.printTitlesRow).toBe("1:1");
  });
});
