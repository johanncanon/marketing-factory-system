// RN-73: sin red ni base de datos. La BD está simulada con una memoria local.
import ExcelJS from "exceljs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { vozTonoMarcaEjemplo } from "@/src/ia/esquemas/plan-pieza.ejemplo";
import { queSeBuscaEjemplo } from "@/src/ia/esquemas/plan-embudo.ejemplo";
import type { EntregableGuardado } from "@/src/bd/entregables";
import type { PiezaGuardada } from "@/src/bd/piezas";
import type { DatoGuardado } from "@/src/dominio/tipos";

const simulado = vi.hoisted(() => ({
  entregables: [] as EntregableGuardado[],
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
vi.mock("@/src/ia/puerta", () => ({}));

const { generarExcel, opcionesExcel, ErrorExcel } = await import("./excel");

const P = "proyecto-1";
const hoy = new Date(2026, 10, 30);

const FILA = {
  semana: 2,
  etapa: "ALCANCE",
  pilar: "Procesos",
  persona: "El dueño que crece",
  canal: "LinkedIn",
  formato: "Carrusel",
  tema: "Entregamos en 6 semanas",
  objetivo: "Que nos conozca",
  llamadoAccion: "Guarda el carrusel",
};
const PIEZA = {
  ideaCentral: "Rápido y bien",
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
  ESQUELETO: { filas: [FILA] },
  MUESTRA: { vozTonoMarca: vozTonoMarcaEjemplo(["El dueño que crece"]), piezas: [{ fila: 1, ...PIEZA }] },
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

beforeEach(() => {
  aprobar("FICHA", "PERSONAS", "EMBUDO", "ESQUELETO", "MUESTRA");
  simulado.piezas = [piezaGuardada("APROBADA")];
  simulado.datos = [];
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
    });
  });
});

describe("generarExcel", () => {
  it("RN-62: solo Esencial trae 4 hojas y el nombre con proyecto, módulos y fecha", async () => {
    const r = await generarExcel(P, { modulos: [], fecha: null, hoy });
    expect(await hojas(r.contenido)).toEqual(["Ficha", "Buyer personas", "Embudo", "Control"]);
    expect(r.nombre).toBe("Plan-Software-Factory-Esencial-2026-11-30.xlsx");
  });

  it("RN-62: el calendario sin las piezas trae la muestra aprobada", async () => {
    const r = await generarExcel(P, { modulos: ["CALENDARIO"], fecha: "2027-02-01", hoy });
    expect(await hojas(r.contenido)).toEqual([
      "Ficha",
      "Buyer personas",
      "Embudo",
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
      "Embudo",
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

  it("RN-62: sin el embudo aprobado no se descarga", async () => {
    aprobar("FICHA", "PERSONAS");
    await expect(generarExcel(P, { modulos: [], fecha: null, hoy })).rejects.toBeInstanceOf(ErrorExcel);
  });
});
