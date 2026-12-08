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
  tema: "Cómo entregamos en 6 semanas",
  objetivo: "Que nos conozca",
  llamadoAccion: "Guarda el carrusel",
};

const pieza = {
  ideaCentral: "Entregar rápido sin perder calidad",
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
  calendario: [{ ...fila, inicioSemana: "2027-02-08", indicador: "Alcance" }],
  // Todas las etapas aprobadas: el calendario no lleva aviso.
  etapasCalendario: { incluidas: ["ALCANCE"], pendientes: [] },
  conFecha: true,
  muestra: [{ numero: 1, fila, pieza }],
  piezas: [
    {
      numero: 1,
      fila,
      pieza,
      origen: ["estrategia.tonoMarca"],
      estado: "REVISION_HUMANA",
      chequeo: { aprobado: false, problemas: ["CTA de otra etapa."] },
    },
  ],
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

  it("RN-64: la ficha, las buyer personas y el embudo traen los dolores", async () => {
    const libro = await releer(await armarLibro(datos, ["FICHA", "PERSONAS", "EMBUDO"]));
    const textos = (nombre: string) => libro.getWorksheet(nombre)!.getSheetValues().flat().map(String);
    expect(textos("Ficha")).toContain("Retrasos en cada entrega\nSobrecostos\nProveedores que no responden\nMiedo a perder datos");
    expect(textos("Buyer personas")).toContain("Retrasos en cada entrega");
    const embudo = libro.getWorksheet("Embudo")!;
    expect(valores(embudo, 1)[5]).toBe("Dolores que ataca");
    expect(valores(embudo, 2)[5]).toBe("Retrasos en cada entrega");
  });

  it("RN-47 y RN-62: el calendario trae la fecha de inicio de la semana si se dio", async () => {
    const libro = await releer(await armarLibro(datos, ["CALENDARIO"]));
    const hoja = libro.getWorksheet("Calendario")!;
    expect(valores(hoja, 1).slice(0, 3)).toEqual(["Semana", "Inicio de semana", "Etapa"]);
    expect(hoja.getCell("A2").value).toBe(2);
    expect(hoja.getCell("C2").value).toBe("Alcance");
    // Rebanada 7: el inicio de semana es una celda de fecha, no texto.
    const inicio = hoja.getCell("B2");
    expect(inicio.value).toBeInstanceOf(Date);
    expect((inicio.value as Date).toISOString().slice(0, 10)).toBe("2027-02-08");
    expect(inicio.numFmt).toBe("dd/mm/yyyy");
  });

  it("RN-62: sin fecha, el calendario trae solo el número de semana", async () => {
    const libro = await releer(await armarLibro({ ...datos, conFecha: false }, ["CALENDARIO"]));
    expect(valores(libro.getWorksheet("Calendario")!, 1).slice(0, 2)).toEqual(["Semana", "Etapa"]);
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
    expect(valores(hoja, 2).slice(0, 3)).toEqual(["Semana", "Inicio de semana", "Etapa"]);
    expect(hoja.getCell("A3").value).toBe(2);
    expect(hoja.views[0]).toMatchObject({ state: "frozen", ySplit: 2 });
    expect(hoja.pageSetup.printTitlesRow).toBe("2:2");
    const fondoAlcance = `FF${etapasRace.ALCANCE.fondo.slice(1).toUpperCase()}`;
    expect(hoja.getCell("C3").fill).toMatchObject({ fgColor: { argb: fondoAlcance } });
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

  it("RN-47: el calendario trae el dolor, la escena y el indicador de cada fila", async () => {
    const libro = await releer(await armarLibro({ ...datos, conFecha: false }, ["CALENDARIO"]));
    const hoja = libro.getWorksheet("Calendario")!;
    const titulos = valores(hoja, 1);
    const fila2 = valores(hoja, 2);
    expect(fila2[titulos.indexOf("Dolor")]).toBe("Retrasos en cada entrega");
    expect(fila2[titulos.indexOf("Escena")]).toBe("Un viernes, con el cliente esperando la versión prometida");
    expect(fila2[titulos.indexOf("Indicador")]).toBe("Alcance");
  });

  it("RN-61: los campos del formato van en columnas separadas", async () => {
    const imagen = {
      ...pieza,
      formato: {
        tipo: "IMAGEN" as const,
        titular: "Entregas sin sorpresas",
        apoyo: "Avances cada semana",
        descripcionVisual: "Un tablero con tareas. Estilo limpio.",
      },
    };
    const libro = await releer(await armarLibro({ ...datos, muestra: [{ numero: 1, fila, pieza: imagen }] }, ["MUESTRA"]));
    const hoja = libro.getWorksheet("Muestra")!;
    const titulos = valores(hoja, 1);
    const fila2 = valores(hoja, 2);
    expect(fila2[titulos.indexOf("Titular, título o asunto")]).toBe("Entregas sin sorpresas");
    expect(fila2[titulos.indexOf("Apoyo, subtítulo o meta descripción")]).toBe("Avances cada semana");
    expect(fila2[titulos.indexOf("Descripción visual")]).toBe("Un tablero con tareas. Estilo limpio.");
  });

  it("RN-61: la hoja de piezas trae origen, estado y resultado del chequeo", async () => {
    const libro = await releer(await armarLibro(datos, ["PIEZAS", "MUESTRA"]));
    const hoja = libro.getWorksheet("Piezas")!;
    expect(valores(hoja, 1).slice(-3)).toEqual(["Origen", "Estado", "Chequeo"]);
    expect(valores(hoja, 2).slice(-3)).toEqual(["estrategia.tonoMarca", "Revisión humana", "No pasó:\nCTA de otra etapa."]);
    expect(valores(libro.getWorksheet("Muestra")!, 2)[6]).toBe("Entregar rápido sin perder calidad");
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
      ["Calendario", "C2"],
      ["Piezas", "C2"],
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
