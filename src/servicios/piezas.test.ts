// RN-73: sin red ni base de datos. La puerta de IA y la BD están simuladas
// con una memoria local.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { vozTonoMarcaEjemplo } from "@/src/ia/esquemas/plan-pieza.ejemplo";
import type { EntregableGuardado } from "@/src/bd/entregables";
import type { PiezaGuardada } from "@/src/bd/piezas";
import type { TramoGuardado } from "@/src/bd/tramos";
import type { DatoGuardado } from "@/src/dominio/tipos";

type Respuesta = { valor: object } | { error: Error };

const simulado = vi.hoisted(() => ({
  entregables: [] as EntregableGuardado[],
  // RN-66: el calendario son sus tramos.
  tramos: [] as TramoGuardado[],
  datos: [] as DatoGuardado[],
  piezas: [] as PiezaGuardada[],
  respuesta: null as Respuesta | null,
  llamadas: [] as Record<string, unknown>[],
  lotes: [] as { indiceFila: number; mes: number; contenido: object; origen: string[] }[][],
  // Lo que pasa mientras la IA responde (por ejemplo, regenerar el esqueleto).
  durante: null as (() => void) | null,
}));

vi.mock("@/src/servicios/entrevista", () => ({
  faseEnCurso: async () => ({ fase: "CONTROL" }),
}));
vi.mock("@/src/bd/propositos", () => ({
  obtenerProposito: async () => null,
  listarPropositos: async () => [],
}));
vi.mock("@/src/bd/proyectos", () => ({ obtenerProyecto: async () => null }));
vi.mock("@/src/bd/datos-estructurados", () => ({
  listarDatosProyecto: async () => simulado.datos,
}));
vi.mock("@/src/bd/tramos", () => ({
  listarTramos: async () => simulado.tramos.map((t) => ({ ...t })),
}));
vi.mock("@/src/bd/entregables", () => ({
  listarEntregables: async () => simulado.entregables.map((e) => ({ ...e })),
}));
vi.mock("@/src/bd/piezas", () => ({
  listarPiezas: async () => simulado.piezas,
  guardarPiezas: async (_p: string, lote: (typeof simulado.lotes)[number]) => {
    simulado.lotes.push(lote);
  },
}));

const consumo = { entrada: 1, salida: 1, escrituraCache: 0, lecturaCache: 0, costoMicroUsd: 100, llamadaIaId: "l1" };

vi.mock("@/src/ia/puerta", () => ({
  transmitirEstructurado: async (p: Record<string, unknown>) => {
    simulado.llamadas.push(p);
    const siguiente = simulado.respuesta;
    if (!siguiente) throw new Error("No hay respuesta simulada");
    const r: Respuesta = siguiente;
    async function* flujo() {
      if ("valor" in r) yield r.valor;
    }
    simulado.durante?.();
    const resultado = "error" in r ? Promise.reject(r.error) : Promise.resolve({ valor: r.valor, consumo });
    resultado.catch(() => {});
    return { flujo: flujo(), resultado };
  },
}));

const { redactarMes, transmitirMes } = await import("./piezas");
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
  formatos: ["Reel", "Carrusel"],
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
const fila = (semana: number, formato: string) => ({
  semana,
  etapa: "ALCANCE",
  pilar: "Café de origen",
  persona: "Laura",
  dolor: "Ruido al estudiar",
  escena: "En época de exámenes, en la mesa del fondo",
  canal: "Instagram",
  formato,
  // RN-51: el tipo lo decide la fila; las piezas simuladas son de TEXTO.
  tipo: "TEXTO",
  intencion: "EDUCAR",
  formula: "PAS",
  tema: `Tema de la semana ${semana}`,
  objetivo: "Que lo conozcan",
  llamadoAccion: "Síguenos",
});
// Mes 1: filas 1 a 3 (semanas 1 a 4). Mes 2: fila 4 (semana 5).
const ESQUELETO = { filas: [fila(1, "Reel"), fila(2, "Carrusel"), fila(4, "Reel"), fila(5, "Carrusel")] };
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
  hashtags: [],
  formato: { tipo: "TEXTO" as const },
});
const MUESTRA = { vozTonoMarca: vozTonoMarcaEjemplo(), piezas: [{ fila: 1, ...pieza("Gancho de muestra 1") }, { fila: 2, ...pieza("Gancho de muestra 2") }] };

const entregable = (capa: EntregableGuardado["capa"], contenido: object, estado: EntregableGuardado["estado"] = "APROBADA") => ({
  capa,
  contenido,
  estado,
  instruccion: null,
  aprobadoEn: null,
});

function dato(clave: string, valor: string, cita: string): DatoGuardado {
  return { id: clave, clave, estado: "RESPONDIDO", valor, cita, tentativo: false, mensajeOrigenId: "m1", creadoEn: new Date() };
}

const loteDe = (filas: number[], origen = ["estrategia.tonoMarca"]) => ({
  piezas: filas.map((f) => ({ fila: f, ...pieza(`Gancho ${f}`), origen })),
});

type LlamadaSimulada = {
  tarea: string;
  marcarCache: boolean;
  sistema: { estable: string; variable: string };
  mensajes: { texto: string }[];
};

async function leerEventos(flujo: ReadableStream<Uint8Array>) {
  const texto = await new Response(flujo).text();
  return texto
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => JSON.parse(l) as { tipo: string; mensaje?: string });
}

beforeEach(() => {
  simulado.entregables = [
    entregable("FICHA", FICHA),
    entregable("PERSONAS", PERSONAS),
    entregable("MUESTRA", MUESTRA),
  ];
  // RN-66: un tramo aprobado con las filas del calendario; el índice de cada
  // fila es su posición.
  simulado.tramos = [tramoAprobado(ESQUELETO.filas)];
  simulado.datos = [
    dato("estrategia.tonoMarca", "Cercano", "hablamos como amigos"),
    dato("estrategia.tratoMarca", "TU", "tuteamos a todos"),
  ];
  simulado.piezas = [];
  simulado.respuesta = null;
  simulado.llamadas = [];
  simulado.lotes = [];
  simulado.durante = null;
});

describe("redactarMes", () => {
  it("RN-50: redacta el mes 1 con el paquete del redactor y guarda cada pieza con su origen", async () => {
    simulado.respuesta = { valor: loteDe([1, 2, 3]) };
    await (await redactarMes(P, 1)).resultado;

    const llamada = simulado.llamadas[0] as LlamadaSimulada;
    expect(llamada.tarea).toBe("plan.piezas");
    expect(llamada.marcarCache).toBe(true);
    // Nota 8: persona completa, muestra y datos de la marca con su cita.
    expect(llamada.sistema.estable).toContain("Dolores: «Ruido al estudiar»");
    expect(llamada.sistema.estable).toContain("### Instagram / Carrusel");
    expect(llamada.sistema.estable).toContain('Cita del dueño: "tuteamos a todos"');
    expect(llamada.mensajes[0].texto).toContain("Fila 3 ");
    expect(llamada.mensajes[0].texto).not.toContain("Fila 4 ");

    expect(simulado.lotes[0]).toEqual([
      { indiceFila: 0, mes: 1, contenido: pieza("Gancho 1"), origen: ["estrategia.tonoMarca"] },
      { indiceFila: 1, mes: 1, contenido: pieza("Gancho 2"), origen: ["estrategia.tonoMarca"] },
      { indiceFila: 2, mes: 1, contenido: pieza("Gancho 3"), origen: ["estrategia.tonoMarca"] },
    ]);
  });

  it("RN-55: la tarjeta de voz va en la parte estable y cada fila trae el tono de su buyer persona", async () => {
    simulado.respuesta = { valor: loteDe([1, 2, 3]) };
    await (await redactarMes(P, 1)).resultado;
    const llamada = simulado.llamadas[0] as LlamadaSimulada;
    expect(llamada.sistema.estable).toContain(
      "Tarjeta de voz de la marca:\n" +
        "Personalidad: es Experta, no Académica; es Cercana, no Confianzuda; es Sobria, no Fría.\n" +
        "Persona gramatical: nosotros.\n" +
        "Trato: tú.\n" +
        "Ritmo: Frases cortas y párrafos de dos líneas.\n" +
        'Prohibido: "soluciones a la medida"; "se lo explico sencillo".',
    );
    expect(llamada.mensajes[0].texto).toContain("Tono: Más directo");
    expect(llamada.sistema.estable).toContain("La voz y el tono de la marca se aplican a todo lo que lee o escucha el público");
  });

  it("RN-55: sin el trato de la entrevista, la tarjeta dice sin dato", async () => {
    simulado.datos = simulado.datos.filter((d) => d.clave !== "estrategia.tratoMarca");
    simulado.respuesta = { valor: loteDe([1, 2, 3]) };
    await (await redactarMes(P, 1)).resultado;
    expect((simulado.llamadas[0] as LlamadaSimulada).sistema.estable).toContain("Trato: sin dato.");
  });

  it("RN-50 y RN-67: cada fila trae su tipo, su intención y su fórmula; la muestra es referencia de voz y de largo, no de estructura", async () => {
    simulado.respuesta = { valor: loteDe([1, 2, 3]) };
    await (await redactarMes(P, 1)).resultado;
    const llamada = simulado.llamadas[0] as LlamadaSimulada;
    expect(llamada.mensajes[0].texto).toContain("  Tipo: TEXTO");
    expect(llamada.mensajes[0].texto).toContain(
      "  Intención: Educar (racional: ayuda a entender o resolver algo; sirve aunque nunca compre)",
    );
    expect(llamada.mensajes[0].texto).toContain("  Fórmula: PAS (problema → agitación → solución)");
    expect(llamada.sistema.estable).toContain("No es un modelo de estructura: la estructura la da la fórmula de la fila.");
    expect(llamada.sistema.estable).not.toContain("imita su tono, su largo, su estructura");
    expect(llamada.sistema.estable).not.toContain("ideaCentral");
  });

  it("RN-51: un lote con una pieza de otro tipo que su fila no se guarda", async () => {
    const lote = loteDe([1, 2, 3]);
    lote.piezas[0] = { ...lote.piezas[0], formato: { tipo: "CARRUSEL", diapositivas: ["Uno"] } as never };
    simulado.respuesta = { valor: lote };
    const g = await redactarMes(P, 1);
    await expect(g.resultado).rejects.toThrow("La pieza de la fila 1 es de tipo CARRUSEL, pero su fila pide TEXTO.");
    expect(simulado.lotes).toHaveLength(0);
  });

  it("RN-50: el mes 2 pide solo sus filas y recibe los ganchos ya usados", async () => {
    simulado.piezas = [
      { id: `p0`, indiceFila: 0, mes: 1, contenido: pieza("Gancho del mes 1"), origen: [], estado: "REDACTADA", intentosReescritura: 0, ultimoChequeo: null },
      { id: `p1`, indiceFila: 1, mes: 1, contenido: pieza("Gancho viejo"), origen: [], estado: "DESACTUALIZADA", intentosReescritura: 0, ultimoChequeo: null },
    ];
    simulado.respuesta = { valor: loteDe([4]) };
    await (await redactarMes(P, 2)).resultado;
    const llamada = simulado.llamadas[0] as LlamadaSimulada;
    expect(llamada.sistema.variable).toContain("- Gancho del mes 1");
    expect(llamada.sistema.variable).toContain("- Gancho de muestra 1");
    expect(llamada.sistema.variable).not.toContain("Gancho viejo");
    expect(simulado.lotes[0].map((p) => p.indiceFila)).toEqual([3]);
  });

  it("RN-43: una pieza desactualizada se vuelve a redactar con su mes", async () => {
    simulado.piezas = [
      { id: `p0`, indiceFila: 0, mes: 1, contenido: pieza("A"), origen: [], estado: "REDACTADA", intentosReescritura: 0, ultimoChequeo: null },
      { id: `p1`, indiceFila: 1, mes: 1, contenido: pieza("B"), origen: [], estado: "DESACTUALIZADA", intentosReescritura: 0, ultimoChequeo: null },
    ];
    simulado.respuesta = { valor: loteDe([2, 3]) };
    await (await redactarMes(P, 1)).resultado;
    expect(simulado.lotes[0].map((p) => p.indiceFila)).toEqual([1, 2]);
  });

  it("RN-49: no redacta sin la muestra aprobada ni gasta", async () => {
    simulado.entregables = simulado.entregables.map((e) =>
      e.capa === "MUESTRA" ? { ...e, estado: "BORRADOR" as const } : e,
    );
    simulado.respuesta = { valor: loteDe([1, 2, 3]) };
    await expect(redactarMes(P, 1)).rejects.toThrow("aprobar un tramo del calendario y la muestra");
    expect(simulado.llamadas).toHaveLength(0);
  });

  it("RN-50: un mes ya redactado no gasta", async () => {
    simulado.piezas = [0, 1, 2].map((i) => ({
      id: `p${i}`,
      ultimoChequeo: null,
      indiceFila: i,
      mes: 1,
      contenido: pieza(`G${i}`),
      origen: [],
      estado: "REDACTADA" as const,
      intentosReescritura: 0,
    }));
    await expect(redactarMes(P, 1)).rejects.toThrow("no tiene piezas por redactar");
    expect(simulado.llamadas).toHaveLength(0);
  });

  it("RN-50: un lote al que le falta una fila no se guarda", async () => {
    simulado.respuesta = { valor: loteDe([1, 2]) };
    const eventos = await leerEventos(transmitirMes(P, 1));
    expect(eventos.at(-1)?.mensaje).toContain("Falta la pieza de la fila 3.");
    expect(simulado.lotes).toHaveLength(0);
  });

  it("RN-54: un lote que cita un dato fuera del paquete no se guarda", async () => {
    simulado.respuesta = { valor: loteDe([1, 2, 3], ["objetivos.meta"]) };
    const g = await redactarMes(P, 1);
    await expect(g.resultado).rejects.toThrow("no está en el paquete");
    expect(simulado.lotes).toHaveLength(0);
  });

  it("RN-51: una salida que no cumple el esquema no se guarda", async () => {
    simulado.respuesta = { error: new Error("No object generated: response did not match schema.") };
    const eventos = await leerEventos(transmitirMes(P, 1));
    expect(eventos.at(-1)).toMatchObject({ tipo: "error" });
    expect(simulado.lotes).toHaveLength(0);
  });

  it("RN-50: una respuesta truncada no se guarda", async () => {
    simulado.respuesta = { error: new ErrorRespuestaTruncada("plan.piezas") };
    const g = await redactarMes(P, 1);
    await expect(g.resultado).rejects.toBeInstanceOf(ErrorRespuestaTruncada);
    expect(simulado.lotes).toHaveLength(0);
  });

  it("RN-50: un rechazo no se guarda", async () => {
    simulado.respuesta = { error: new ErrorRechazoIa("plan.piezas") };
    const g = await redactarMes(P, 1);
    await expect(g.resultado).rejects.toBeInstanceOf(ErrorRechazoIa);
    expect(simulado.lotes).toHaveLength(0);
  });

  it("RN-43: si el esqueleto cambió mientras se redactaba, el lote no se guarda", async () => {
    simulado.respuesta = { valor: loteDe([1, 2, 3]) };
    simulado.durante = () => {
      simulado.entregables = simulado.entregables.map((e) =>
        e.capa === "MUESTRA" ? { ...e, estado: "DESACTUALIZADA" as const } : e,
      );
    };
    const g = await redactarMes(P, 1);
    await expect(g.resultado).rejects.toThrow("cambiaron mientras se redactaba");
    expect(simulado.lotes).toHaveLength(0);
  });
});
