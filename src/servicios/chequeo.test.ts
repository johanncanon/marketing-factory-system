// RN-73: sin red ni base de datos. La puerta de IA y la BD están simuladas
// con una memoria local.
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
  // Respuestas en orden, por tarea. Un Error simula una falla técnica.
  respuestas: {} as Record<string, (object | Error)[]>,
  llamadas: [] as Record<string, unknown>[],
  chequeos: [] as { piezaId: string; intento: number; problemas: string[]; aprobado: boolean }[],
  cambios: [] as { piezaId: string; estado: string; contenido?: object; origen?: string[]; intentosReescritura?: number }[],
}));

vi.mock("@/src/servicios/entrevista", () => ({ faseEnCurso: async () => ({ fase: "CONTROL" }) }));
vi.mock("@/src/bd/propositos", () => ({ obtenerProposito: async () => null, listarPropositos: async () => [] }));
vi.mock("@/src/bd/proyectos", () => ({ obtenerProyecto: async () => null }));
vi.mock("@/src/bd/datos-estructurados", () => ({ listarDatosProyecto: async () => simulado.datos }));
vi.mock("@/src/bd/tramos", () => ({
  listarTramos: async () => simulado.tramos.map((t) => ({ ...t })),
}));
vi.mock("@/src/bd/entregables", () => ({
  listarEntregables: async () => simulado.entregables.map((e) => ({ ...e })),
}));
vi.mock("@/src/bd/piezas", () => ({
  listarPiezas: async () => simulado.piezas,
  guardarChequeo: async (piezaId: string, c: { intento: number; problemas: string[]; aprobado: boolean }) => {
    simulado.chequeos.push({ piezaId, ...c });
  },
  actualizarPieza: async (piezaId: string, c: Omit<(typeof simulado.cambios)[number], "piezaId">) => {
    simulado.cambios.push({ piezaId, ...c });
  },
}));

const consumo = { entrada: 1, salida: 1, escrituraCache: 0, lecturaCache: 0, costoMicroUsd: 100, llamadaIaId: "l1" };

vi.mock("@/src/ia/puerta", () => ({
  generarEstructurado: async (p: { tarea: string }) => {
    simulado.llamadas.push(p);
    const siguiente = simulado.respuestas[p.tarea]?.shift();
    if (!siguiente) throw new Error(`No hay respuesta simulada para ${p.tarea}`);
    if (siguiente instanceof Error) throw siguiente;
    return { valor: siguiente, consumo };
  },
}));

const { revisarMes, transmitirRevision } = await import("./chequeo");
const { ErrorRechazoIa, ErrorRespuestaTruncada } = await import("@/src/ia/errores");

const P = "proyecto-1";

const FICHA = {
  secciones: {
    situacion: ["Cafetería de barrio"],
    objetivos: ["Vender más"],
    estrategia: ["Público joven"],
    tactica: ["Instagram"],
    accion: ["Enero"],
    control: ["Mensual"],
  },
  supuestos: [],
  pendientes: [],
  pilares: ["Café de origen"],
  canales: ["Instagram"],
  formatos: ["Reel"],
  dolores: ["Ruido al estudiar", "Wifi lento", "Mesas ocupadas", "Café caro"],
};
const PERSONAS = {
  personas: [
    {
      nombre: "Laura",
      perfil: "Estudiante",
      disparador: "Cuando empiezan los exámenes",
      necesidades: ["Estudiar"],
      dolores: ["Ruido al estudiar"],
      objeciones: ["Precio"],
      criteriosDecision: ["Cercanía"],
      canales: ["Instagram"],
      tono: "Cercano",
    },
  ],
};
const indicador = { nombre: "Alcance", meta: "1000", herramienta: "Instagram", frecuenciaRevision: "Mensual" };
const EMBUDO = {
  etapas: (["ALCANCE", "INTERACCION", "CONVERSION", "FIDELIZACION"] as const).map((etapa) => ({
    etapa,
    semanaInicio: 1,
    semanaFin: 8,
    peso: 25,
    queSeBusca: queSeBuscaEjemplo({ titulo: `Lo que se busca en ${etapa}` }),
    dolores: ["Ruido al estudiar"],
    pilares: ["Café de origen"],
    indicador,
  })),
};
const fila = (semana: number) => ({
  semana,
  etapa: "ALCANCE",
  pilar: "Café de origen",
  persona: "Laura",
  dolor: "Ruido al estudiar",
  escena: "En época de exámenes, en la mesa del fondo",
  canal: "Instagram",
  formato: "Reel",
  // RN-51: el tipo lo decide la fila; las piezas simuladas son de TEXTO.
  tipo: "TEXTO",
  intencion: "EDUCAR",
  formula: "PAS",
  tema: `Tema ${semana}`,
  objetivo: "Que lo conozcan",
  llamadoAccion: "Síguenos",
});
const ESQUELETO = { filas: [fila(1), fila(2), fila(5)] };
const tramoAprobado = (filas: object[]): TramoGuardado => ({
  etapa: "ALCANCE",
  semanaInicio: 1,
  semanaFin: 5,
  contenido: { filas: filas.map((f, indice) => ({ ...f, indice })) },
  estado: "APROBADA",
  instruccion: null,
  aprobadoEn: null,
});

const pieza = (gancho: string) => ({
  gancho,
  cuerpo: "Cuerpo",
  cta: "Síguenos",
  hashtags: ["#cafe"],
  formato: { tipo: "TEXTO" as const },
});
const MUESTRA = { vozTonoMarca: vozTonoMarcaEjemplo(), piezas: [{ fila: 1, ...pieza("Gancho de muestra") }] };

const entregable = (capa: EntregableGuardado["capa"], contenido: object) => ({
  capa,
  contenido,
  estado: "APROBADA" as const,
  instruccion: null,
  aprobadoEn: null,
});

function guardada(indiceFila: number, mes: number, estado: PiezaGuardada["estado"] = "REDACTADA"): PiezaGuardada {
  return {
    id: `p${indiceFila}`,
    indiceFila,
    mes,
    contenido: pieza(`Gancho ${indiceFila}`),
    origen: ["estrategia.tonoMarca"],
    estado,
    intentosReescritura: 0,
    ultimoChequeo: null,
  };
}

const BIEN = { hablaASuPersona: true, correspondeASuEtapa: true, afirmacionesSinRespaldo: [], comentario: "" };
const MAL = {
  hablaASuPersona: true,
  correspondeASuEtapa: false,
  afirmacionesSinRespaldo: ["Envío gratis"],
  comentario: "Pide comprar en Alcance.",
};
const REESCRITA = { ...pieza("Gancho nuevo"), origen: ["estrategia.tonoMarca"] };

type Llamada = { tarea: string; sistema: { estable: string; variable: string }; mensajes: { texto: string }[] };

beforeEach(() => {
  simulado.entregables = [
    entregable("FICHA", FICHA),
    entregable("PERSONAS", PERSONAS),
    entregable("EMBUDO", EMBUDO),
    entregable("MUESTRA", MUESTRA),
  ];
  // RN-66: un tramo aprobado con las filas del calendario; el índice de cada
  // fila es su posición.
  simulado.tramos = [tramoAprobado(ESQUELETO.filas)];
  simulado.datos = [
    { id: "d1", clave: "estrategia.tonoMarca", estado: "RESPONDIDO", valor: "Cercano", cita: "como amigos", tentativo: false, mensajeOrigenId: "m1", creadoEn: new Date() },
  ];
  // Mes 1: filas 1 y 2. Mes 2: fila 3.
  simulado.piezas = [guardada(0, 1), guardada(2, 2)];
  simulado.respuestas = {};
  simulado.llamadas = [];
  simulado.chequeos = [];
  simulado.cambios = [];
});

describe("revisarMes", () => {
  it("RN-52: una pieza que pasa queda APROBADA sin reescribir", async () => {
    simulado.respuestas = { "plan.chequeo": [BIEN] };
    const resumen = await revisarMes(P, 1);
    expect(resumen).toEqual({ aprobadas: 1, revisionHumana: 0, sinRevisar: 0 });
    expect(simulado.chequeos).toEqual([{ piezaId: "p0", intento: 0, problemas: [], aprobado: true }]);
    expect(simulado.cambios).toEqual([{ piezaId: "p0", estado: "APROBADA" }]);
    expect(simulado.llamadas.map((l) => (l as Llamada).tarea)).toEqual(["plan.chequeo"]);
  });

  it("RN-52: el chequeo recibe la ficha, los datos de la marca, la persona y su etapa", async () => {
    simulado.respuestas = { "plan.chequeo": [BIEN] };
    await revisarMes(P, 1);
    const llamada = simulado.llamadas[0] as Llamada;
    expect(llamada.sistema.estable).toContain("Cafetería de barrio");
    expect(llamada.sistema.estable).toContain('Cita del dueño: "como amigos"');
    expect(llamada.sistema.variable).toContain("Lo que se busca en ALCANCE");
    expect(llamada.sistema.variable).toContain("Dolores: «Ruido al estudiar»");
    expect(llamada.mensajes[0].texto).toContain("Gancho 0");
  });

  it("RN-53: si falla, se reescribe una vez y, si pasa, queda APROBADA", async () => {
    simulado.respuestas = { "plan.chequeo": [MAL, BIEN], "plan.reescritura": [REESCRITA] };
    const resumen = await revisarMes(P, 1);
    expect(resumen.aprobadas).toBe(1);
    expect(simulado.chequeos.map((c) => [c.intento, c.aprobado])).toEqual([
      [0, false],
      [1, true],
    ]);
    expect(simulado.chequeos[0].problemas).toContain("Afirma algo que no está respaldado: Envío gratis.");
    const { origen, ...contenido } = REESCRITA;
    expect(simulado.cambios).toEqual([
      { piezaId: "p0", estado: "APROBADA", contenido, origen, intentosReescritura: 1 },
    ]);
    // La reescritura recibe los problemas y los ganchos ya usados.
    const reescritura = simulado.llamadas[1] as Llamada;
    expect(reescritura.tarea).toBe("plan.reescritura");
    expect(reescritura.mensajes[0].texto).toContain("No corresponde a su etapa.");
    expect(reescritura.sistema.variable).toContain("- Gancho 2");
    expect(reescritura.sistema.variable).toContain("- Gancho de muestra");
    // RN-50 y RN-55: escribe con la fórmula de la fila y el tono de la entrevista.
    expect(reescritura.mensajes[0].texto).toContain("  Fórmula: PAS (problema → agitación → solución)");
    expect(reescritura.sistema.estable).toContain("tal como los dio el dueño en la entrevista");
    expect(reescritura.sistema.estable).toContain("no de estructura: la estructura la da la fórmula de la fila");
  });

  it("RN-53: si vuelve a fallar tras la reescritura, queda en REVISION_HUMANA", async () => {
    simulado.respuestas = { "plan.chequeo": [MAL, MAL], "plan.reescritura": [REESCRITA] };
    const resumen = await revisarMes(P, 1);
    expect(resumen.revisionHumana).toBe(1);
    expect(simulado.cambios[0]).toMatchObject({ estado: "REVISION_HUMANA", intentosReescritura: 1 });
    expect(simulado.llamadas.filter((l) => (l as Llamada).tarea === "plan.reescritura")).toHaveLength(1);
  });

  it("RN-53: una reescritura truncada cuenta como intento y deja la pieza en REVISION_HUMANA", async () => {
    simulado.respuestas = { "plan.chequeo": [MAL], "plan.reescritura": [new ErrorRespuestaTruncada("plan.reescritura")] };
    await revisarMes(P, 1);
    expect(simulado.cambios).toEqual([{ piezaId: "p0", estado: "REVISION_HUMANA", intentosReescritura: 1 }]);
    expect(simulado.chequeos[1].problemas[0]).toContain("La reescritura falló");
  });

  it("RN-53: una reescritura rechazada deja la pieza en REVISION_HUMANA", async () => {
    simulado.respuestas = { "plan.chequeo": [MAL], "plan.reescritura": [new ErrorRechazoIa("plan.reescritura")] };
    await revisarMes(P, 1);
    expect(simulado.cambios[0]).toMatchObject({ estado: "REVISION_HUMANA" });
  });

  it("RN-54: una reescritura con un origen fuera del paquete deja la pieza en REVISION_HUMANA", async () => {
    simulado.respuestas = {
      "plan.chequeo": [MAL],
      "plan.reescritura": [{ ...REESCRITA, origen: ["objetivos.meta"] }],
    };
    await revisarMes(P, 1);
    expect(simulado.cambios[0]).toMatchObject({ estado: "REVISION_HUMANA" });
    expect(simulado.chequeos[1].problemas[0]).toContain("no está en el paquete");
  });

  it("RN-51: una reescritura de otro tipo que su fila deja la pieza en REVISION_HUMANA", async () => {
    simulado.respuestas = {
      "plan.chequeo": [MAL],
      "plan.reescritura": [{ ...REESCRITA, formato: { tipo: "CARRUSEL", diapositivas: ["Uno"] } }],
    };
    await revisarMes(P, 1);
    expect(simulado.cambios[0]).toMatchObject({ estado: "REVISION_HUMANA", intentosReescritura: 1 });
    expect(simulado.chequeos[1].problemas[0]).toContain("es de tipo CARRUSEL, pero su fila pide TEXTO");
  });

  it("RN-52: si el chequeo llega cortado, la pieza sigue REDACTADA y no se guarda nada", async () => {
    simulado.respuestas = { "plan.chequeo": [new ErrorRespuestaTruncada("plan.chequeo")] };
    const resumen = await revisarMes(P, 1);
    expect(resumen).toEqual({ aprobadas: 0, revisionHumana: 0, sinRevisar: 1 });
    expect(simulado.chequeos).toHaveLength(0);
    expect(simulado.cambios).toHaveLength(0);
  });

  it("RN-52: un error de estructura basta para reescribir, aunque el contenido esté bien", async () => {
    simulado.piezas = [{ ...guardada(0, 1), contenido: { ...pieza("G"), hashtags: ["cafe"] } }];
    simulado.respuestas = { "plan.chequeo": [BIEN, BIEN], "plan.reescritura": [REESCRITA] };
    await revisarMes(P, 1);
    expect(simulado.chequeos[0].problemas).toEqual(['El hashtag "cafe" debe empezar con # y no tener espacios.']);
    expect(simulado.cambios[0]).toMatchObject({ estado: "APROBADA", intentosReescritura: 1 });
  });

  it("RN-52: solo se revisan las piezas REDACTADA del mes", async () => {
    simulado.piezas = [guardada(0, 1, "APROBADA"), guardada(1, 1, "DESACTUALIZADA"), guardada(2, 2)];
    await expect(revisarMes(P, 1)).rejects.toThrow("no tiene piezas por revisar");
    expect(simulado.llamadas).toHaveLength(0);
  });

  it("RN-49: no revisa sin la muestra aprobada", async () => {
    simulado.entregables = simulado.entregables.filter((e) => e.capa !== "MUESTRA");
    await expect(revisarMes(P, 1)).rejects.toThrow("aprobar un tramo del calendario y la muestra");
    expect(simulado.llamadas).toHaveLength(0);
  });

  it("RN-52: en streaming avisa cada pieza y el resumen", async () => {
    simulado.piezas = [guardada(0, 1), guardada(1, 1)];
    simulado.respuestas = { "plan.chequeo": [BIEN, BIEN] };
    const texto = await new Response(transmitirRevision(P, 1)).text();
    const eventos = texto.split("\n").filter(Boolean).map((l) => JSON.parse(l) as { tipo: string });
    expect(eventos.filter((e) => e.tipo === "pieza")).toHaveLength(2);
    expect(eventos.at(-1)).toEqual({ tipo: "fin", aprobadas: 2, revisionHumana: 0, sinRevisar: 0 });
  });
});
