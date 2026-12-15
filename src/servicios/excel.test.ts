// RN-73: sin red ni base de datos. La BD está simulada con una memoria local.
import ExcelJS from "exceljs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { vozTonoMarcaEjemplo } from "@/src/ia/esquemas/plan-pieza.ejemplo";
import { queSeBuscaEjemplo } from "@/src/ia/esquemas/plan-embudo.ejemplo";
import type { EntregableGuardado } from "@/src/bd/entregables";
import type { PiezaGuardada } from "@/src/bd/piezas";
import type { TramoGuardado } from "@/src/bd/tramos";
import type { DatoGuardado } from "@/src/dominio/tipos";

const simulado = vi.hoisted(() => ({
  entregables: [] as EntregableGuardado[],
  // RN-66: el calendario son sus tramos.
  tramos: [] as TramoGuardado[],
  datos: [] as DatoGuardado[],
  piezas: [] as PiezaGuardada[],
}));

vi.mock("@/src/servicios/entrevista", () => ({ faseEnCurso: async () => ({ fase: "CONTROL" }) }));
vi.mock("@/src/bd/propositos", () => ({
  obtenerProposito: async () => null,
  listarPropositos: async () => [{ fase: "SITUACION", estado: "CONFIRMADO", texto: "Entender el negocio", confirmadoEn: null }],
}));
vi.mock("@/src/bd/proyectos", () => ({
  obtenerProyecto: async (id: string) => (id === P ? { id: P, nombre: "Software Factory" } : null),
}));
vi.mock("@/src/bd/datos-estructurados", () => ({ listarDatosProyecto: async () => simulado.datos }));
vi.mock("@/src/bd/entregables", () => ({ listarEntregables: async () => simulado.entregables }));
vi.mock("@/src/bd/piezas", () => ({ listarPiezas: async () => simulado.piezas }));
vi.mock("@/src/bd/tramos", () => ({ listarTramos: async () => simulado.tramos }));
vi.mock("@/src/ia/puerta", () => ({}));

const { generarExcel, opcionesExcel, ErrorExcel } = await import("./excel");

const P = "proyecto-1";
const hoy = new Date(2026, 10, 30);

const FILA = {
  semana: 2,
  etapa: "ALCANCE",
  pilar: "Procesos",
  persona: "El dueño que crece",
  dolor: "b",
  escena: "Un viernes por la tarde",
  canal: "LinkedIn",
  formato: "Carrusel",
  tipo: "CARRUSEL",
  intencion: "EDUCAR",
  formula: "PAS",
  tema: "Entregamos en 6 semanas",
  objetivo: "Que nos conozca",
  llamadoAccion: "Guarda el carrusel",
};
const PIEZA = {
  gancho: "¿6 semanas?",
  cuerpo: "Así lo hacemos.",
  cta: "Escríbenos",
  hashtags: [],
  formato: { tipo: "TEXTO" },
};
const ETAPA = (etapa: string) => ({
  etapa,
  semanaInicio: 1,
  semanaFin: 26,
  peso: 25,
  queSeBusca: queSeBuscaEjemplo(),
  dolores: ["b"],
  pilares: ["Procesos"],
  indicador: { nombre: "Mensajes", meta: "10", herramienta: "LinkedIn", frecuenciaRevision: "Mensual" },
});
const CONTENIDOS = {
  FICHA: {
    secciones: {
      situacion: ["Fábrica"],
      objetivos: ["Clientes"],
      estrategia: ["Pymes"],
      tactica: ["LinkedIn"],
      accion: ["Febrero"],
      control: ["Mensual"],
    },
    supuestos: [],
    pendientes: [],
    pilares: ["Procesos"],
    canales: ["LinkedIn"],
    formatos: ["Carrusel"],
    dolores: ["b", "d", "e", "f"],
  },
  PERSONAS: {
    personas: [
      {
        nombre: "El dueño que crece",
        perfil: "Pyme",
        disparador: "Cuando empiezan los exámenes",
        necesidades: ["a"],
        dolores: ["b"],
        objeciones: ["c"],
        criteriosDecision: ["Cercanía"],
        canales: ["LinkedIn"],
        tono: "Directo",
      },
    ],
  },
  EMBUDO: { etapas: ["ALCANCE", "INTERACCION", "CONVERSION", "FIDELIZACION"].map(ETAPA) },
  MUESTRA: { vozTonoMarca: vozTonoMarcaEjemplo(["El dueño que crece"]), piezas: [{ fila: 1, ...PIEZA }] },
};

// RN-66: un tramo aprobado con la fila del calendario (índice 0).
const TRAMO: TramoGuardado = {
  etapa: "ALCANCE",
  semanaInicio: 1,
  semanaFin: 26,
  contenido: { filas: [{ ...FILA, indice: 0 }] },
  estado: "APROBADA",
  instruccion: null,
  aprobadoEn: null,
};

function aprobar(...capas: (keyof typeof CONTENIDOS)[]) {
  simulado.entregables = capas.map((capa) => ({
    capa,
    estado: "APROBADA",
    contenido: CONTENIDOS[capa],
    instruccion: null,
  })) as EntregableGuardado[];
}

function piezaGuardada(estado: PiezaGuardada["estado"]): PiezaGuardada {
  return {
    id: "pz1",
    indiceFila: 0,
    mes: 1,
    contenido: PIEZA,
    origen: ["estrategia.tonoMarca"],
    estado,
    intentosReescritura: 0,
    ultimoChequeo: { intento: 1, aprobado: true, problemas: [] },
  };
}

async function hojas(contenido: Uint8Array): Promise<string[]> {
  const libro = new ExcelJS.Workbook();
  await libro.xlsx.load(contenido.buffer as ArrayBuffer);
  return libro.worksheets.map((h) => h.name);
}

// RN-47: 3 publicaciones por semana; el día de cada fila sale de ahí.
const FRECUENCIA: DatoGuardado = {
  id: "d0",
  clave: "accion.frecuencia",
  estado: "RESPONDIDO",
  valor: { min: 3, max: 3 },
  cita: "tres por semana",
  tentativo: false,
  mensajeOrigenId: "m1",
  creadoEn: new Date(2026, 0, 1),
};

beforeEach(() => {
  aprobar("FICHA", "PERSONAS", "EMBUDO", "MUESTRA");
  simulado.tramos = [TRAMO];
  simulado.piezas = [piezaGuardada("APROBADA")];
  simulado.datos = [FRECUENCIA];
});

describe("opcionesExcel", () => {
  it("RN-62: ofrece los módulos disponibles y prellena la fecha legible", async () => {
    simulado.datos = [
      {
        id: "d1",
        clave: "accion.fechaInicio",
        estado: "RESPONDIDO",
        valor: "1 de febrero de 2027",
        cita: "el 1 de febrero de 2027",
      } as DatoGuardado,
    ];
    expect(await opcionesExcel(P)).toEqual({
      disponibles: ["ESENCIAL", "CALENDARIO", "PIEZAS"],
      fechaInicio: "2027-02-01",
      // RN-66: solo Alcance tiene su tramo aprobado.
      etapasCalendario: { incluidas: ["Alcance"], pendientes: ["Interacción", "Conversión", "Fidelización"] },
      conVozTonoMarca: true,
    });
  });
});

describe("generarExcel", () => {
  it("RN-62: solo Esencial trae sus 4 hojas, más la voz y tono de marca aprobada, y el nombre con proyecto, módulos y fecha", async () => {
    const r = await generarExcel(P, { modulos: [], fecha: null, hoy });
    expect(await hojas(r.contenido)).toEqual(["Ficha", "Buyer personas", "Voz y tono de marca", "Embudo", "Control"]);
    expect(r.nombre).toBe("Plan-Software-Factory-Esencial-2026-11-30.xlsx");
  });

  it("RN-62: el calendario sin las piezas trae la muestra aprobada", async () => {
    const r = await generarExcel(P, { modulos: ["CALENDARIO"], fecha: "2027-02-01", hoy });
    expect(await hojas(r.contenido)).toEqual([
      "Ficha",
      "Buyer personas",
      "Voz y tono de marca",
      "Embudo",
      "Guía del calendario",
      "Calendario",
      "Control",
      "Muestra",
    ]);
  });

  it("RN-61 y RN-62: con las piezas va la hoja Piezas y ya no la muestra", async () => {
    const r = await generarExcel(P, { modulos: ["CALENDARIO", "PIEZAS"], fecha: null, hoy });
    expect(await hojas(r.contenido)).toEqual([
      "Ficha",
      "Buyer personas",
      "Voz y tono de marca",
      "Embudo",
      "Guía del calendario",
      "Calendario",
      "Piezas",
      "Control",
    ]);
    expect(r.nombre).toBe("Plan-Software-Factory-Esencial-Calendario-Piezas-2026-11-30.xlsx");
  });

  it("RN-62: rechaza un módulo no disponible", async () => {
    simulado.piezas = [piezaGuardada("DESACTUALIZADA")];
    await expect(generarExcel(P, { modulos: ["PIEZAS"], fecha: null, hoy })).rejects.toThrow(
      new ErrorExcel("No está disponible: Piezas."),
    );
  });

  it("RN-62 y RN-66: el calendario avisa en su primera fila las etapas que faltan por aprobar", async () => {
    const r = await generarExcel(P, { modulos: ["CALENDARIO"], fecha: null, hoy });
    const libro = new ExcelJS.Workbook();
    await libro.xlsx.load(r.contenido.buffer as ArrayBuffer);
    expect(libro.getWorksheet("Calendario")!.getCell("A1").value).toBe(
      "Incluye: Alcance. Pendientes: Interacción, Conversión y Fidelización (se agregan al aprobar su tramo).",
    );
  });

  it("RN-47 y RN-62: el calendario trae el N° y el día de cada fila; con fecha, la fecha real de ese día", async () => {
    const celdas = async (fecha: string | null) => {
      const r = await generarExcel(P, { modulos: ["CALENDARIO"], fecha, hoy });
      const libro = new ExcelJS.Workbook();
      await libro.xlsx.load(r.contenido.buffer as ArrayBuffer);
      // La fila 1 avisa las etapas pendientes y la 2 es el encabezado.
      const hoja = libro.getWorksheet("Calendario")!;
      return [hoja.getCell("A3").value, hoja.getCell("B3").value];
    };
    // Índice 0 con 3 por semana: la primera del lunes. La semana 2 empieza el lunes 8 de febrero de 2027.
    expect(await celdas("2027-02-01")).toEqual([1, "Lun 8-feb"]);
    expect(await celdas(null)).toEqual([1, "S2 · Lun"]);
  });

  it("RN-47: sin la frecuencia de publicación no se arma el calendario", async () => {
    simulado.datos = [];
    await expect(generarExcel(P, { modulos: ["CALENDARIO"], fecha: null, hoy })).rejects.toBeInstanceOf(ErrorExcel);
  });

  it("RN-61: las piezas y la muestra traen el N°, el día, la red y el tipo de su fila", async () => {
    const linea = async (modulos: ("CALENDARIO" | "PIEZAS")[], hoja: string) => {
      const r = await generarExcel(P, { modulos, fecha: "2027-02-01", hoy });
      const libro = new ExcelJS.Workbook();
      await libro.xlsx.load(r.contenido.buffer as ArrayBuffer);
      // La fila 1 son los grupos y la 2, el encabezado.
      const h = libro.getWorksheet(hoja)!;
      return ["A3", "B3", "C3", "D3", "E3"].map((c) => h.getCell(c).value);
    };
    const esperada = [1, "Lun 8-feb", "LinkedIn", "Carrusel (Carrusel)", "¿6 semanas?"];
    expect(await linea(["PIEZAS"], "Piezas")).toEqual(esperada);
    expect(await linea(["CALENDARIO"], "Muestra")).toEqual(esperada);
  });

  it("RN-61: sin la frecuencia de publicación no se arman las piezas", async () => {
    simulado.datos = [];
    await expect(generarExcel(P, { modulos: ["PIEZAS"], fecha: null, hoy })).rejects.toBeInstanceOf(ErrorExcel);
  });

  it("RN-62: sin la muestra aprobada no va la voz y tono de marca", async () => {
    aprobar("FICHA", "PERSONAS", "EMBUDO");
    const r = await generarExcel(P, { modulos: [], fecha: null, hoy });
    expect(await hojas(r.contenido)).not.toContain("Voz y tono de marca");
    expect((await opcionesExcel(P)).conVozTonoMarca).toBe(false);
  });

  it("RN-66: sin un tramo aprobado, el calendario no está disponible", async () => {
    simulado.tramos = [{ ...TRAMO, estado: "BORRADOR" }];
    expect((await opcionesExcel(P)).disponibles).toEqual(["ESENCIAL", "PIEZAS"]);
  });

  it("RN-62: sin el embudo aprobado no se descarga", async () => {
    aprobar("FICHA", "PERSONAS");
    await expect(generarExcel(P, { modulos: [], fecha: null, hoy })).rejects.toBeInstanceOf(ErrorExcel);
  });
});
