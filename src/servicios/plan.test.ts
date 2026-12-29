// RN-73: sin red ni base de datos. La puerta de IA, la BD y la entrevista
// están simuladas con una memoria local.
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { EntregableGuardado } from "@/src/bd/entregables";
import type { PiezaGuardada } from "@/src/bd/piezas";
import type { TramoGuardado } from "@/src/bd/tramos";
import { intencionPorEtapa } from "@/src/config/intencion";
import type { DatoGuardado, EtapaRace } from "@/src/dominio/tipos";
import { vozTonoMarcaEjemplo } from "@/src/ia/esquemas/plan-pieza.ejemplo";
import { queSeBuscaEjemplo } from "@/src/ia/esquemas/plan-embudo.ejemplo";

type Respuesta = { valor: object } | { error: Error };

const simulado = vi.hoisted(() => ({
  completa: true,
  entregables: [] as EntregableGuardado[],
  // RN-66: el calendario son sus tramos.
  tramos: [] as TramoGuardado[],
  datos: [] as DatoGuardado[],
  piezas: [] as PiezaGuardada[],
  // Una respuesta para todas las llamadas, o una fila: una por llamada.
  respuesta: null as Respuesta | Respuesta[] | null,
  llamadas: [] as Record<string, unknown>[],
  guardados: [] as Record<string, unknown>[],
}));

vi.mock("@/src/servicios/entrevista", () => ({
  faseEnCurso: async () => ({ fase: simulado.completa ? "CONTROL" : "ACCION" }),
}));

vi.mock("@/src/bd/propositos", () => ({
  obtenerProposito: async () => ({ texto: "x", estado: "CONFIRMADO", confirmadoEn: new Date() }),
  listarPropositos: async () => [
    { fase: "SITUACION", texto: "Cafetería de barrio.\nPendiente: ventas al mes", estado: "CONFIRMADO", confirmadoEn: null },
    { fase: "ESTRATEGIA", texto: "Público joven.\nSupuesto: la marca sonará cercana", estado: "CONFIRMADO", confirmadoEn: null },
  ],
}));

vi.mock("@/src/bd/proyectos", () => ({
  obtenerProyecto: async (id: string) => ({ id, nombre: "Cafetería", tratoEntrevista: "USTED" }),
}));

vi.mock("@/src/bd/datos-estructurados", () => ({
  listarDatosProyecto: async () => simulado.datos,
}));

vi.mock("@/src/bd/piezas", () => ({
  listarPiezas: async () => simulado.piezas,
}));

vi.mock("@/src/bd/entregables", () => ({
  listarEntregables: async () => simulado.entregables.map((e) => ({ ...e })),
  guardarBorrador: async (p: {
    capa: EntregableGuardado["capa"];
    contenido: object;
    instruccion: string | null;
    desactualizar: string[];
  }) => {
    simulado.guardados.push(p);
    simulado.entregables = simulado.entregables
      .filter((e) => e.capa !== p.capa)
      .map((e) => (p.desactualizar.includes(e.capa) ? { ...e, estado: "DESACTUALIZADA" as const } : e));
    // RN-66: con el calendario se desactualizan sus tramos.
    if (p.desactualizar.includes("ESQUELETO")) {
      simulado.tramos = simulado.tramos.map((t) => ({ ...t, estado: "DESACTUALIZADA" as const }));
    }
    simulado.entregables.push({
      capa: p.capa,
      contenido: p.contenido,
      estado: "BORRADOR",
      instruccion: p.instruccion,
      aprobadoEn: null,
    });
  },
  actualizarContenido: async (_p: string, capa: string, contenido: object) => {
    simulado.entregables = simulado.entregables.map((e) => (e.capa === capa ? { ...e, contenido } : e));
  },
  aprobarEntregable: async (_p: string, capa: string, ahora: Date) => {
    simulado.entregables = simulado.entregables.map((e) =>
      e.capa === capa ? { ...e, estado: "APROBADA" as const, aprobadoEn: ahora } : e,
    );
  },
}));

vi.mock("@/src/bd/tramos", () => ({
  listarTramos: async () => simulado.tramos.map((t) => ({ ...t })),
  guardarTramoBorrador: async (p: {
    etapa: TramoGuardado["etapa"];
    semanaInicio: number;
    semanaFin: number;
    contenido: object;
    instruccion: string | null;
    indices: number[];
    desactualizarMuestra: boolean;
    todasLasPiezas: boolean;
  }) => {
    simulado.guardados.push(p);
    simulado.tramos = simulado.tramos.filter((t) => !(t.etapa === p.etapa && t.semanaInicio === p.semanaInicio));
    simulado.tramos.push({
      etapa: p.etapa,
      semanaInicio: p.semanaInicio,
      semanaFin: p.semanaFin,
      contenido: p.contenido,
      estado: "BORRADOR",
      instruccion: p.instruccion,
      aprobadoEn: null,
    });
    if (p.desactualizarMuestra) {
      simulado.entregables = simulado.entregables.map((e) =>
        e.capa === "MUESTRA" ? { ...e, estado: "DESACTUALIZADA" as const } : e,
      );
    }
  },
  aprobarTramo: async (_p: string, etapa: string, semanaInicio: number, ahora: Date) => {
    simulado.tramos = simulado.tramos.map((t) =>
      t.etapa === etapa && t.semanaInicio === semanaInicio ? { ...t, estado: "APROBADA" as const, aprobadoEn: ahora } : t,
    );
  },
}));

const consumo = { entrada: 1, salida: 1, escrituraCache: 0, lecturaCache: 0, costoMicroUsd: 100, llamadaIaId: "l1" };

vi.mock("@/src/ia/puerta", () => ({
  transmitirEstructurado: async (p: Record<string, unknown>) => {
    simulado.llamadas.push(p);
    const siguiente = Array.isArray(simulado.respuesta) ? simulado.respuesta.shift() : simulado.respuesta;
    if (!siguiente) throw new Error("No hay respuesta simulada");
    const r: Respuesta = siguiente;
    async function* flujo() {
      if ("valor" in r) yield r.valor;
    }
    const resultado = "error" in r ? Promise.reject(r.error) : Promise.resolve({ valor: r.valor, consumo });
    resultado.catch(() => {});
    return { flujo: flujo(), resultado };
  },
}));

const { aprobarCapa, aprobarTramo, editarFicha, editarQueSeBusca, estadoPlan, generarCapa, generarTramo, transmitirCapa } =
  await import("./plan");
const { ErrorRechazoIa, ErrorRespuestaTruncada } = await import("@/src/ia/errores");
type EventoPlan = import("./plan").EventoPlan;

const P = "proyecto-1";

const FICHA = {
  secciones: {
    situacion: ["Cafetería de barrio"],
    objetivos: ["Vender más en 3 meses"],
    estrategia: ["Público joven"],
    tactica: ["Instagram"],
    accion: ["Empieza en enero"],
    control: ["Revisa cada mes"],
  },
  supuestos: ["la marca sonará cercana"],
  pendientes: ["ventas al mes"],
  pilares: ["Café de origen"],
  canales: ["Instagram"],
  formatos: ["Reel"],
  // RN-64: de 4 a 8 dolores.
  dolores: ["El ruido no los deja estudiar", "No encuentran enchufes", "El wifi se cae", "Las mesas siempre están ocupadas"],
};

const PERSONAS = {
  personas: [
    {
      nombre: "Laura",
      perfil: "Estudiante",
      disparador: "Cuando empiezan los exámenes",
      necesidades: ["Un lugar para estudiar"],
      dolores: ["El ruido no los deja estudiar"],
      objeciones: ["Precio"],
      criteriosDecision: ["Cercanía"],
      canales: ["Instagram"],
      tono: "Cercano",
    },
  ],
};

function entregable(
  capa: EntregableGuardado["capa"],
  estado: EntregableGuardado["estado"],
  contenido: object,
): EntregableGuardado {
  return { capa, estado, contenido, instruccion: null, aprobadoEn: null };
}

async function leerEventos(flujo: ReadableStream<Uint8Array>): Promise<EventoPlan[]> {
  const texto = await new Response(flujo).text();
  return texto
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => JSON.parse(l) as EventoPlan);
}

beforeEach(() => {
  simulado.completa = true;
  simulado.entregables = [];
  simulado.tramos = [];
  simulado.datos = [];
  simulado.piezas = [];
  simulado.respuesta = null;
  simulado.llamadas = [];
  simulado.guardados = [];
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("generarCapa", () => {
  it("RN-42: genera la ficha en streaming y la guarda como BORRADOR", async () => {
    simulado.respuesta = { valor: FICHA };
    const eventos = await leerEventos(transmitirCapa(P, "FICHA", null));
    expect(eventos.at(0)).toEqual({ tipo: "parcial", contenido: FICHA });
    expect(eventos.at(-1)).toEqual({ tipo: "fin" });
    expect(simulado.entregables).toEqual([entregable("FICHA", "BORRADOR", FICHA)]);
    expect(simulado.llamadas[0]).toMatchObject({ tarea: "plan.ficha", versionPrompt: "plan.ficha@5" });
  });

  it("RN-40 y RN-42: el prompt de la ficha recibe los propósitos con sus supuestos y pendientes", async () => {
    simulado.respuesta = { valor: FICHA };
    await (await generarCapa(P, "FICHA", null)).resultado;
    const llamada = simulado.llamadas[0] as { sistema: { variable: string } };
    expect(llamada.sistema.variable).toContain("Supuesto: la marca sonará cercana");
    expect(llamada.sistema.variable).toContain("Pendiente: ventas al mes");
  });

  it("RN-42: el prompt de la ficha recibe la cita literal de cada dato respondido", async () => {
    simulado.datos = [dato("situacion.productos", ["software a la medida"], "Hacemos software a la medida")];
    simulado.respuesta = { valor: FICHA };
    await (await generarCapa(P, "FICHA", null)).resultado;
    const llamada = simulado.llamadas[0] as { sistema: { variable: string } };
    expect(llamada.sistema.variable).toContain('Dijo: "Hacemos software a la medida"');
  });

  it("RN-42: no genera la ficha si la entrevista no está completa", async () => {
    simulado.completa = false;
    simulado.respuesta = { valor: FICHA };
    await expect(generarCapa(P, "FICHA", null)).rejects.toThrow("no está completa");
    expect(simulado.llamadas).toHaveLength(0);
  });

  it("RN-41: no genera las personas sin la ficha aprobada", async () => {
    simulado.entregables = [entregable("FICHA", "BORRADOR", FICHA)];
    simulado.respuesta = { valor: PERSONAS };
    await expect(generarCapa(P, "PERSONAS", null)).rejects.toThrow("aprobar la capa anterior");
    expect(simulado.llamadas).toHaveLength(0);
  });

  it("RN-42: las personas reciben solo la ficha aprobada", async () => {
    simulado.entregables = [entregable("FICHA", "APROBADA", FICHA)];
    simulado.respuesta = { valor: PERSONAS };
    await (await generarCapa(P, "PERSONAS", null)).resultado;
    const llamada = simulado.llamadas[0] as { tarea: string; sistema: { variable: string } };
    expect(llamada.tarea).toBe("plan.personas");
    expect(simulado.llamadas[0].versionPrompt).toBe("plan.personas@10");
    expect(llamada.sistema.variable).toContain("Café de origen");
    expect(llamada.sistema.variable).not.toContain("Pendiente: ventas al mes");
  });

  it("RN-44: regenerar con instrucción manda la versión anterior y guarda la instrucción", async () => {
    simulado.entregables = [entregable("FICHA", "BORRADOR", FICHA)];
    simulado.respuesta = { valor: FICHA };
    await (await generarCapa(P, "FICHA", "  Agrega TikTok  ")).resultado;
    const llamada = simulado.llamadas[0] as { mensajes: { texto: string }[] };
    expect(llamada.mensajes[0].texto).toContain("Agrega TikTok");
    expect(llamada.mensajes[0].texto).toContain("Café de origen");
    expect(simulado.guardados[0]).toMatchObject({ instruccion: "Agrega TikTok" });
  });

  it("RN-43: regenerar la ficha deja desactualizadas las capas siguientes", async () => {
    simulado.entregables = [entregable("FICHA", "APROBADA", FICHA), entregable("PERSONAS", "APROBADA", PERSONAS)];
    simulado.respuesta = { valor: FICHA };
    await (await generarCapa(P, "FICHA", null)).resultado;
    expect(simulado.entregables.find((e) => e.capa === "PERSONAS")?.estado).toBe("DESACTUALIZADA");
    expect(simulado.entregables.find((e) => e.capa === "FICHA")?.estado).toBe("BORRADOR");
  });

  it("RN-57: una salida que no cumple el esquema no se guarda", async () => {
    simulado.entregables = [entregable("FICHA", "APROBADA", FICHA)];
    simulado.respuesta = { error: new Error("No object generated: response did not match schema.") };
    const eventos = await leerEventos(transmitirCapa(P, "PERSONAS", null));
    expect(eventos.at(-1)).toMatchObject({ tipo: "error" });
    expect(simulado.guardados).toHaveLength(0);
  });

  it("RN-41: una respuesta truncada no se guarda", async () => {
    simulado.respuesta = { error: new ErrorRespuestaTruncada("plan.ficha") };
    const g = await generarCapa(P, "FICHA", null);
    await expect(g.resultado).rejects.toBeInstanceOf(ErrorRespuestaTruncada);
    expect(simulado.guardados).toHaveLength(0);
  });

  it("RN-41: un rechazo no se guarda y conserva la versión anterior", async () => {
    simulado.entregables = [entregable("FICHA", "APROBADA", FICHA)];
    simulado.respuesta = { error: new ErrorRechazoIa("plan.ficha") };
    const g = await generarCapa(P, "FICHA", null);
    await expect(g.resultado).rejects.toBeInstanceOf(ErrorRechazoIa);
    expect(simulado.entregables).toEqual([entregable("FICHA", "APROBADA", FICHA)]);
  });
});

describe("dolores (RN-64)", () => {
  it("RN-64: el prompt de las buyer personas recibe los dolores de la ficha", async () => {
    simulado.entregables = [entregable("FICHA", "APROBADA", FICHA)];
    simulado.respuesta = { valor: PERSONAS };
    await (await generarCapa(P, "PERSONAS", null)).resultado;
    const llamada = simulado.llamadas[0] as { sistema: { variable: string } };
    expect(llamada.sistema.variable).toContain("Dolores de los clientes:\n- El ruido no los deja estudiar");
  });

  it("RN-64: las buyer personas pueden ajustar la redacción de los dolores de la ficha", async () => {
    simulado.entregables = [entregable("FICHA", "APROBADA", FICHA)];
    const persona = { ...PERSONAS.personas[0], dolores: ["En época de exámenes, el ruido no los deja concentrarse"] };
    simulado.respuesta = { valor: { personas: [persona] } };
    await (await generarCapa(P, "PERSONAS", null)).resultado;
    expect(simulado.entregables.find((e) => e.capa === "PERSONAS")?.estado).toBe("BORRADOR");
  });

  it("RN-43: una capa guardada con un esquema anterior se ve desactualizada y bloquea la siguiente", async () => {
    // Una ficha de antes de la rebanada 9: sin la lista de dolores.
    const fichaVieja = { ...FICHA, dolores: undefined };
    simulado.entregables = [entregable("FICHA", "APROBADA", fichaVieja)];
    const estado = await estadoPlan(P);
    expect(estado.capas[0]).toMatchObject({ capa: "FICHA", estado: "DESACTUALIZADA", contenido: null });
    expect(estado.capas[1].puedeGenerar).toBe(false);
    simulado.respuesta = { valor: PERSONAS };
    await expect(generarCapa(P, "PERSONAS", null)).rejects.toThrow("aprobar la capa anterior");
    expect(simulado.llamadas).toHaveLength(0);
  });
});

function dato(clave: string, valor: DatoGuardado["valor"], cita = "x"): DatoGuardado {
  return { id: clave, clave, estado: "RESPONDIDO", valor, cita, tentativo: false, mensajeOrigenId: "m1", creadoEn: new Date() };
}

const indicador = { nombre: "Mensajes", meta: "20 al mes", herramienta: "Instagram", frecuenciaRevision: "Mensual" };
const etapaEmbudo = (etapa: EtapaRace, semana: number, peso: number) => ({
  etapa,
  semanaInicio: semana,
  semanaFin: semana,
  peso,
  queSeBusca: queSeBuscaEjemplo(),
  dolores: ["El ruido no los deja estudiar"],
  pilares: ["Café de origen"],
  indicador,
});
// AUN_NO y 1 mes = 4 semanas: una etapa por semana, una tras otra.
const EMBUDO = {
  etapas: [
    etapaEmbudo("ALCANCE", 1, 40),
    etapaEmbudo("INTERACCION", 2, 30),
    etapaEmbudo("CONVERSION", 3, 20),
    etapaEmbudo("FIDELIZACION", 4, 10),
  ],
};
const fila = (semana: number, etapa: string) => ({
  semana,
  etapa,
  pilar: "Café de origen",
  persona: "Laura",
  dolor: "El ruido no los deja estudiar",
  escena: "En época de exámenes, en la mesa del fondo",
  canal: "Instagram",
  formato: "Reel",
  tipo: "VIDEO",
  // RN-67: la primera intención y la primera fórmula permitidas para la etapa.
  intencion: intencionPorEtapa[etapa as EtapaRace].intenciones[0],
  formula: intencionPorEtapa[etapa as EtapaRace].formulas[0],
  tema: "Origen del café",
  objetivo: "Que lo conozcan",
  llamadoAccion: "Síguenos",
});
describe("embudo", () => {
  beforeEach(() => {
    simulado.datos = [
      dato("situacion.tieneClientes", "AUN_NO"),
      dato("objetivos.plazoPlan", { min: 1, max: 1 }),
      dato("accion.frecuencia", { min: 1, max: 2 }),
      dato("accion.fechaInicio", "el 15 de enero"),
    ];
    simulado.entregables = [entregable("FICHA", "APROBADA", FICHA), entregable("PERSONAS", "APROBADA", PERSONAS)];
  });

  it("RN-45: un embudo válido se guarda y el prompt recibe la regla secuencial", async () => {
    simulado.respuesta = { valor: EMBUDO };
    await (await generarCapa(P, "EMBUDO", null)).resultado;
    expect(simulado.entregables.find((e) => e.capa === "EMBUDO")?.estado).toBe("BORRADOR");
    const llamada = simulado.llamadas[0] as { tarea: string; sistema: { variable: string } };
    expect(llamada.tarea).toBe("plan.embudo");
    expect(llamada.sistema.variable).toContain("Plazo del plan: 4 semanas");
    expect(llamada.sistema.variable).toContain("una tras otra");
  });

  it("RN-44: con los pilares formateados en la ficha, el embudo los copia limpios y se guarda", async () => {
    const pilares = FICHA.pilares.map((x) => `*${x}*`);
    simulado.entregables = [
      entregable("FICHA", "APROBADA", { ...FICHA, pilares }),
      entregable("PERSONAS", "APROBADA", PERSONAS),
    ];
    simulado.respuesta = { valor: EMBUDO };
    await (await generarCapa(P, "EMBUDO", null)).resultado;
    expect(simulado.entregables.find((e) => e.capa === "EMBUDO")?.estado).toBe("BORRADOR");
    const llamada = simulado.llamadas[0] as { sistema: { variable: string; estable: string } };
    expect(llamada.sistema.variable + llamada.sistema.estable).not.toContain(`*${FICHA.pilares[0]}*`);
  });

  it("RN-44: con un pilar largo (título en negrita y descripción), el embudo usa solo el título", async () => {
    const pilares = FICHA.pilares.map((x) => `*${x}:*\nDescripción larga de ${x}.`);
    simulado.entregables = [
      entregable("FICHA", "APROBADA", { ...FICHA, pilares }),
      entregable("PERSONAS", "APROBADA", PERSONAS),
    ];
    simulado.respuesta = { valor: EMBUDO };
    await (await generarCapa(P, "EMBUDO", null)).resultado;
    expect(simulado.entregables.find((e) => e.capa === "EMBUDO")?.estado).toBe("BORRADOR");
    const llamada = simulado.llamadas[0] as { sistema: { variable: string; estable: string } };
    const prompt = llamada.sistema.variable + llamada.sistema.estable;
    expect(prompt).toContain(`Pilares:\n- ${FICHA.pilares[0]}\n`);
    expect(prompt).toContain(`Qué abarca cada pilar:\n- «${FICHA.pilares[0]}»: Descripción larga de ${FICHA.pilares[0]}.`);
  });

  it("RN-58: las capas siguientes reciben la decisión de compra de cada buyer persona", async () => {
    simulado.respuesta = { valor: EMBUDO };
    await (await generarCapa(P, "EMBUDO", null)).resultado;
    const llamada = simulado.llamadas[0] as { sistema: { variable: string } };
    expect(llamada.sistema.variable).toContain("Perfil: Estudiante");
    expect(llamada.sistema.variable).toContain("Disparador: Cuando empiezan los exámenes");
    expect(llamada.sistema.variable).toContain("Criterios de decisión: Cercanía");
  });

  it("RN-59: el prompt del embudo pide redacción directa y cálida, sin tono de guion", async () => {
    simulado.respuesta = { valor: EMBUDO };
    await (await generarCapa(P, "EMBUDO", null)).resultado;
    const llamada = simulado.llamadas[0] as { versionPrompt: string; sistema: { estable: string } };
    expect(llamada.versionPrompt).toBe("plan.embudo@7");
    expect(llamada.sistema.estable).toContain('Nunca abras una frase con "Que…"');
    expect(llamada.sistema.estable).toContain("Directo no es seco");
  });

  it("RN-64: el embudo pide solo dolores de las buyer personas, y uno que ataca una necesidad no se guarda", async () => {
    const conNecesidad = {
      etapas: EMBUDO.etapas.map((e, i) => (i === 2 ? { ...e, dolores: ["Un lugar para estudiar"] } : e)),
    };
    simulado.respuesta = { valor: conNecesidad };
    const g = await generarCapa(P, "EMBUDO", null);
    await expect(g.resultado).rejects.toThrow(
      "La etapa CONVERSION ataca «Un lugar para estudiar», que no es un dolor de las buyer personas.",
    );
    const llamada = simulado.llamadas[0] as { sistema: { estable: string } };
    expect(llamada.sistema.estable).toContain("Nunca uses una necesidad ni una objeción como dolor.");
    expect(llamada.sistema.estable).toContain("CONVERSION: los dolores que pesan al decidir a quién contratar.");
    expect(simulado.guardados).toHaveLength(0);
  });

  it("RN-59: el estado del plan marca las partes de qué se busca con tono de guion", async () => {
    const conGuion = {
      etapas: EMBUDO.etapas.map((e, i) =>
        i === 0 ? { ...e, queSeBusca: queSeBuscaEjemplo({ hacen: "Que pasen a probarlo." }) } : e,
      ),
    };
    simulado.entregables.push(entregable("EMBUDO", "BORRADOR", conGuion));
    const capa = (await estadoPlan(P)).capas.find((c) => c.capa === "EMBUDO");
    expect(capa?.avisos).toEqual([{ etapa: EMBUDO.etapas[0].etapa, campo: "hacen" }]);
    expect(capa?.puedeEditar).toBe(true);
  });

  it("RN-44: qué se busca se edita a mano en borrador, sin cambiar el estado", async () => {
    simulado.entregables.push(entregable("EMBUDO", "BORRADOR", EMBUDO));
    const etapa = EMBUDO.etapas[1].etapa;
    await editarQueSeBusca(P, etapa, queSeBuscaEjemplo({ hacen: "  Escriben por mensaje para preguntar.  " }));
    const guardado = simulado.entregables.find((e) => e.capa === "EMBUDO");
    expect(guardado?.estado).toBe("BORRADOR");
    const etapas = (guardado?.contenido as typeof EMBUDO).etapas;
    expect(etapas[1].queSeBusca.hacen).toBe("Escriben por mensaje para preguntar.");
    expect(etapas[0]).toEqual(EMBUDO.etapas[0]);
  });

  it("RN-44: no se edita un embudo aprobado ni se deja una parte vacía", async () => {
    simulado.entregables.push(entregable("EMBUDO", "APROBADA", EMBUDO));
    const etapa = EMBUDO.etapas[0].etapa;
    await expect(editarQueSeBusca(P, etapa, queSeBuscaEjemplo())).rejects.toThrow("borrador");
    simulado.entregables = simulado.entregables.map((e) => (e.capa === "EMBUDO" ? { ...e, estado: "BORRADOR" as const } : e));
    await expect(editarQueSeBusca(P, etapa, queSeBuscaEjemplo({ aQuien: "   " }))).rejects.toThrow("vacía");
  });

  it("RN-45: un embudo cuyos pesos no suman 100 no se guarda", async () => {
    const malo = { etapas: [...EMBUDO.etapas.slice(0, 3), etapaEmbudo("FIDELIZACION", 4, 20)] };
    simulado.respuesta = { valor: malo };
    const eventos = await leerEventos(transmitirCapa(P, "EMBUDO", null));
    expect(eventos.at(-1)).toMatchObject({ tipo: "error" });
    expect((eventos.at(-1) as { mensaje: string }).mensaje).toContain("Los pesos suman 110, no 100.");
    expect(simulado.guardados).toHaveLength(0);
  });

  it("RN-45: sin el plazo, el embudo no se genera ni gasta", async () => {
    simulado.datos = [dato("situacion.tieneClientes", "AUN_NO")];
    simulado.respuesta = { valor: EMBUDO };
    await expect(generarCapa(P, "EMBUDO", null)).rejects.toThrow("Faltan datos de la entrevista");
    expect(simulado.llamadas).toHaveLength(0);
  });
});

// AUN_NO, 1 mes (4 semanas) y 1 pieza por semana: una ranura por etapa, en
// orden (ALCANCE es la semana 1, índice 0; INTERACCION la 2, índice 1…).
const tramoDe = (etapa: TramoGuardado["etapa"], filas: object[], estado: TramoGuardado["estado"] = "APROBADA") => ({
  etapa,
  semanaInicio: 1,
  semanaFin: 1,
  contenido: { filas: filas.map((f, indice) => ({ ...f, indice })) },
  estado,
  instruccion: null,
  aprobadoEn: null,
});

describe("editar la ficha (RN-44)", () => {
  it("RN-44: la ficha en borrador se edita bloque por bloque, sin cambiar el estado", async () => {
    simulado.entregables.push(entregable("FICHA", "BORRADOR", FICHA));
    expect((await estadoPlan(P)).capas.find((c) => c.capa === "FICHA")?.puedeEditar).toBe(true);
    await editarFicha(P, "estrategia", ["  Público joven y estudiantes  ", "", "Tono cercano"]);
    await editarFicha(P, "pilares", ["Café de origen", "Espacio para estudiar"]);
    await editarFicha(P, "supuestos", []);
    const guardado = simulado.entregables.find((e) => e.capa === "FICHA");
    expect(guardado?.estado).toBe("BORRADOR");
    const ficha = guardado?.contenido as typeof FICHA;
    expect(ficha.secciones.estrategia).toEqual(["Público joven y estudiantes", "Tono cercano"]);
    expect(ficha.pilares).toEqual(["Café de origen", "Espacio para estudiar"]);
    expect(ficha.supuestos).toEqual([]);
    expect(ficha.secciones.situacion).toEqual(FICHA.secciones.situacion);
  });

  it("RN-44 y RN-64: no se edita la ficha aprobada, ni quedan 3 dolores ni pilares vacíos", async () => {
    simulado.entregables.push(entregable("FICHA", "APROBADA", FICHA));
    expect((await estadoPlan(P)).capas.find((c) => c.capa === "FICHA")?.puedeEditar).toBe(false);
    await expect(editarFicha(P, "estrategia", ["Otro público"])).rejects.toThrow("borrador");
    simulado.entregables = simulado.entregables.map((e) => (e.capa === "FICHA" ? { ...e, estado: "BORRADOR" as const } : e));
    await expect(editarFicha(P, "dolores", FICHA.dolores.slice(0, 3))).rejects.toThrow("entre 4 y 8");
    await expect(editarFicha(P, "pilares", ["  ", ""])).rejects.toThrow("al menos uno");
    expect(simulado.entregables.find((e) => e.capa === "FICHA")?.contenido).toEqual(FICHA);
  });
});

describe("tramos del calendario (RN-66)", () => {
  beforeEach(() => {
    simulado.datos = [
      dato("situacion.tieneClientes", "AUN_NO"),
      dato("objetivos.plazoPlan", { min: 1, max: 1 }),
      dato("accion.frecuencia", { min: 1, max: 2 }),
      dato("accion.fechaInicio", "el 15 de enero"),
    ];
    simulado.entregables = [
      entregable("FICHA", "APROBADA", FICHA),
      entregable("PERSONAS", "APROBADA", PERSONAS),
      entregable("EMBUDO", "APROBADA", EMBUDO),
    ];
  });

  type LlamadaTramo = { versionPrompt: string; sistema: { estable: string; variable: string } };

  it("RN-66: el tramo de una etapa recibe solo sus semanas y se guarda en borrador con el índice fijo", async () => {
    simulado.respuesta = { valor: { filas: [fila(1, "ALCANCE")] } };
    await (await generarTramo(P, "ALCANCE", null)).resultado;
    const llamada = simulado.llamadas[0] as LlamadaTramo;
    expect(llamada.versionPrompt).toBe("plan.esqueleto@10");
    expect(llamada.sistema.variable).toContain("Tramo: etapa ALCANCE.");
    // RN-67: la tabla de intención y fórmulas, y lo permitido en este tramo.
    expect(llamada.sistema.estable).toContain("- PAS: problema → agitación → solución.");
    expect(llamada.sistema.estable).toContain("- CONVERSION: intención INSPIRAR o CONVENCER; fórmula AIDA o FAB.");
    expect(llamada.sistema.estable).toContain(
      "Fórmula: tú la eliges entre las permitidas para la etapa, según la intención, el dolor y el tema de la fila. " +
        "Si la etapa permite más de una, varíalas dentro del tramo.",
    );
    expect(llamada.sistema.variable).toContain("Permitidas en este tramo: intención ENTRETENER o EDUCAR; fórmula PAS o BAB.");
    expect(llamada.sistema.variable).toContain("Semana 1: 1 piezas de ALCANCE");
    expect(llamada.sistema.variable).not.toContain("Semana 2:");
    expect(llamada.sistema.variable).toContain("Dolores que debe cubrir: «El ruido no los deja estudiar»");
    expect(llamada.sistema.estable).not.toContain("suma a");
    expect(simulado.tramos).toHaveLength(1);
    expect(simulado.tramos[0]).toMatchObject({
      etapa: "ALCANCE",
      estado: "BORRADOR",
      contenido: { filas: [{ semana: 1, indice: 0 }] },
    });
    expect(simulado.guardados[0]).toMatchObject({ indices: [0], desactualizarMuestra: false, todasLasPiezas: false });
  });

  it("RN-44: con pilares y canales formateados en la ficha, el tramo se valida con los nombres limpios", async () => {
    const formateada = { ...FICHA, pilares: FICHA.pilares.map((x) => `*${x}*`), canales: FICHA.canales.map((x) => `_${x}_`) };
    simulado.entregables = simulado.entregables.map((e) => (e.capa === "FICHA" ? { ...e, contenido: formateada } : e));
    simulado.respuesta = { valor: { filas: [fila(1, "ALCANCE")] } };
    await (await generarTramo(P, "ALCANCE", null)).resultado;
    expect(simulado.tramos[0]).toMatchObject({ etapa: "ALCANCE", estado: "BORRADOR" });
    const llamada = simulado.llamadas[0] as LlamadaTramo;
    expect(llamada.sistema.variable).toContain(`- Pilares: ${FICHA.pilares.join(" | ")}`);
    expect(llamada.sistema.variable).toContain(`- Canales: ${FICHA.canales.join(" | ")}`);
  });

  it("RN-66: un tramo con piezas de otra etapa o de otras semanas no se guarda", async () => {
    simulado.respuesta = { valor: { filas: [fila(2, "INTERACCION")] } };
    const g = await generarTramo(P, "ALCANCE", null);
    await expect(g.resultado).rejects.toThrow("no es de este tramo");
    expect(simulado.guardados).toHaveLength(0);
  });

  it("RN-65: un tramo con un dolor que no es de su buyer persona se guarda y lo avisa", async () => {
    simulado.respuesta = { valor: { filas: [{ ...fila(1, "ALCANCE"), dolor: "El café es caro" }] } };
    await (await generarTramo(P, "ALCANCE", null)).resultado;
    const estado = await estadoPlan(P);
    const alcance = estado.tramos.find((t) => t.etapa === "ALCANCE");
    expect(alcance?.estado).toBe("BORRADOR");
    expect(alcance?.avisos).toContain("N° 1 (semana 1): el dolor «El café es caro» no es de la buyer persona «Laura».");
  });

  it("RN-65: una fila con una necesidad como dolor o un tema largo se guarda y lo avisa", async () => {
    const tema = "Por qué el ruido de la biblioteca no los deja estudiar y qué hacer en época de exámenes";
    simulado.respuesta = { valor: { filas: [{ ...fila(1, "ALCANCE"), dolor: "Un lugar para estudiar", tema }] } };
    await (await generarTramo(P, "ALCANCE", null)).resultado;
    const alcance = (await estadoPlan(P)).tramos.find((t) => t.etapa === "ALCANCE");
    expect(alcance?.avisos).toEqual([
      "N° 1 (semana 1): el dolor «Un lugar para estudiar» no es de la buyer persona «Laura».",
      "Ninguna fila usa el dolor «El ruido no los deja estudiar».",
      "N° 1 (semana 1): el tema tiene 18 palabras; el máximo es 12.",
    ]);
  });

  it("RN-47 y RN-67: un tramo con una intención o una fórmula no permitida para la etapa no se guarda", async () => {
    simulado.respuesta = { valor: { filas: [{ ...fila(1, "ALCANCE"), intencion: "CONVENCER", formula: "AIDA" }] } };
    const g = await generarTramo(P, "ALCANCE", null);
    await expect(g.resultado).rejects.toThrow("la intención CONVENCER no está permitida en ALCANCE");
    expect(simulado.guardados).toHaveLength(0);
  });

  it("RN-47: cada fila del tramo trae su N° y su día; sin una fecha completa, el día va con su semana", async () => {
    simulado.respuesta = { valor: { filas: [fila(1, "ALCANCE")] } };
    await (await generarTramo(P, "ALCANCE", null)).resultado;
    const alcance = (await estadoPlan(P)).tramos.find((t) => t.etapa === "ALCANCE");
    // 1 pieza por semana: martes. "El 15 de enero" no trae año.
    expect(alcance?.filas.map((f) => [f.numero, f.dia])).toEqual([[1, "S1 · Mar"]]);
  });

  it("RN-43: un tramo guardado sin tipo, intención ni fórmula no se lee y cuenta como desactualizado", async () => {
    const anterior: Record<string, unknown> = { ...fila(1, "ALCANCE") };
    for (const campo of ["tipo", "intencion", "formula"]) delete anterior[campo];
    simulado.tramos = [tramoDe("ALCANCE", [anterior])];
    const estado = await estadoPlan(P);
    const alcance = estado.tramos.find((t) => t.etapa === "ALCANCE");
    expect(alcance?.estado).toBe("DESACTUALIZADA");
    expect(alcance?.filas).toEqual([]);
    expect(estado.capas.find((c) => c.capa === "ESQUELETO")?.estado).toBe("DESACTUALIZADA");
    expect(estado.filas).toEqual([]);
  });

  it("RN-66: cada tramo recibe los temas de los demás para no repetirlos", async () => {
    simulado.tramos = [tramoDe("INTERACCION", [{ ...fila(2, "INTERACCION"), tema: "Cómo tostamos" }])];
    simulado.respuesta = { valor: { filas: [fila(1, "ALCANCE")] } };
    await (await generarTramo(P, "ALCANCE", null)).resultado;
    expect((simulado.llamadas[0] as LlamadaTramo).sistema.variable).toContain("- Cómo tostamos");
  });

  it("RN-44 y RN-66: un tramo se aprueba por separado y el calendario cuenta como aprobado", async () => {
    simulado.respuesta = { valor: { filas: [fila(1, "ALCANCE")] } };
    await (await generarTramo(P, "ALCANCE", null)).resultado;
    await aprobarTramo(P, "ALCANCE", new Date(2026, 11, 7));
    const estado = await estadoPlan(P);
    expect(estado.tramos.map((t) => [t.etapa, t.estado])).toEqual([
      ["ALCANCE", "APROBADA"],
      ["INTERACCION", null],
      ["CONVERSION", null],
      ["FIDELIZACION", null],
    ]);
    expect(estado.capas.find((c) => c.capa === "ESQUELETO")?.estado).toBe("APROBADA");
    expect(estado.filas.map((f) => f.indice)).toEqual([0]);
    // RN-61: las filas de la muestra y las piezas traen su N° y su día.
    expect(estado.filas.map((f) => [f.numero, f.dia])).toEqual([[1, "S1 · Mar"]]);
    await expect(aprobarTramo(P, "ALCANCE")).rejects.toThrow("Solo se aprueba un tramo en borrador");
  });

  it("RN-43 y RN-66: regenerar el embudo deja desactualizados todos los tramos", async () => {
    simulado.tramos = [tramoDe("ALCANCE", [fila(1, "ALCANCE")])];
    simulado.respuesta = { valor: EMBUDO };
    await (await generarCapa(P, "EMBUDO", null)).resultado;
    expect(simulado.tramos.map((t) => t.estado)).toEqual(["DESACTUALIZADA"]);
  });

  it("RN-66: el calendario no se genera ni se aprueba como una sola capa", async () => {
    await expect(generarCapa(P, "ESQUELETO", null)).rejects.toThrow("por etapa");
    await expect(aprobarCapa(P, "ESQUELETO")).rejects.toThrow("por tramos");
    expect(simulado.llamadas).toHaveLength(0);
  });

  it("RN-47: sin la frecuencia, el tramo no se genera ni gasta", async () => {
    simulado.datos = simulado.datos.filter((d) => d.clave !== "accion.frecuencia");
    simulado.respuesta = { valor: { filas: [fila(1, "ALCANCE")] } };
    await expect(generarTramo(P, "ALCANCE", null)).rejects.toThrow("Faltan datos de la entrevista");
    expect(simulado.llamadas).toHaveLength(0);
  });
});

describe("aprobarCapa", () => {
  it("RN-44: aprueba un borrador", async () => {
    simulado.entregables = [entregable("FICHA", "BORRADOR", FICHA)];
    const ahora = new Date(2026, 10, 30);
    await aprobarCapa(P, "FICHA", ahora);
    expect(simulado.entregables[0]).toMatchObject({ estado: "APROBADA", aprobadoEn: ahora });
  });

  it("RN-43: una capa desactualizada no se aprueba", async () => {
    simulado.entregables = [entregable("FICHA", "APROBADA", FICHA), entregable("PERSONAS", "DESACTUALIZADA", PERSONAS)];
    await expect(aprobarCapa(P, "PERSONAS")).rejects.toThrow("Solo se aprueba");
  });
});

describe("estadoPlan", () => {
  it("RN-41 y RN-49: muestra las 5 capas en orden y solo deja generar la siguiente a una aprobada", async () => {
    simulado.entregables = [entregable("FICHA", "APROBADA", FICHA)];
    const e = await estadoPlan(P);
    expect(e.capas.map((c) => c.capa)).toEqual(["FICHA", "PERSONAS", "EMBUDO", "ESQUELETO", "MUESTRA"]);
    expect(e.capas.map((c) => c.puedeGenerar)).toEqual([true, true, false, false, false]);
    expect(e.capas[0].contenido).toEqual(FICHA);
  });

  it("RN-45: el embudo dice qué datos de la entrevista faltan", async () => {
    const e = await estadoPlan(P);
    expect(e.capas[2].faltan.length).toBe(2);
    expect(e.capas[0].faltan).toEqual([]);
  });
});

// --- Rebanada 5: muestra y piezas por mes ---------------------------------------

const filaCanal = (semana: number, canal: string, formato: string) => ({
  ...fila(semana, "ALCANCE"),
  canal,
  formato,
});
const ESQUELETO_MIXTO = {
  filas: [
    filaCanal(1, "Instagram", "Reel"),
    filaCanal(2, "Instagram", "Carrusel"),
    filaCanal(3, "Instagram", "Reel"),
    filaCanal(5, "Instagram", "Carrusel"),
  ],
};
// RN-51: el tipo de la pieza es el de su fila (VIDEO en estas filas).
const piezaMuestra = (filaNumero: number, gancho: string) => ({
  fila: filaNumero,
  gancho,
  cuerpo: "Cuerpo",
  cta: "Síguenos",
  hashtags: ["#cafe"],
  formato: { tipo: "VIDEO" as const, escenas: [{ seVe: "La taza", seDice: "Recién tostado" }], duracionSegundos: 30 },
});

describe("muestra (capa 5)", () => {
  beforeEach(() => {
    simulado.datos = [dato("estrategia.tonoMarca", "Cercano y alegre", "hablamos como amigos")];
    simulado.entregables = [
      entregable("FICHA", "APROBADA", FICHA),
      entregable("PERSONAS", "APROBADA", PERSONAS),
      entregable("EMBUDO", "APROBADA", EMBUDO),
    ];
    // RN-66: un tramo aprobado con las filas del calendario (índice = posición).
    simulado.tramos = [tramoDe("ALCANCE", ESQUELETO_MIXTO.filas)];
  });

  // RN-49: la muestra son dos llamadas: la voz y tono de marca y, con ella,
  // las piezas.
  const enDosLlamadas = (vozTonoMarca: object, piezas: object[]) => [
    { valor: vozTonoMarca },
    { valor: { piezas } },
  ];

  it("RN-49: primero escribe la voz y tono de marca y luego las piezas que la ejemplifican, y guarda las dos", async () => {
    simulado.respuesta = enDosLlamadas(vozTonoMarcaEjemplo(), [piezaMuestra(1, "A"), piezaMuestra(2, "B")]);
    await (await generarCapa(P, "MUESTRA", null)).resultado;
    type Llamada = { tarea: string; versionPrompt: string; sistema: { variable: string }; mensajes: { texto: string }[] };
    const [voz, piezas] = simulado.llamadas as Llamada[];
    expect(simulado.llamadas).toHaveLength(2);
    expect([voz.versionPrompt, piezas.versionPrompt]).toEqual(["plan.vozTonoMarca@2", "plan.muestras@7"]);
    expect(voz.sistema.variable).toContain('Cita del dueño: "hablamos como amigos"');
    expect(piezas.sistema.variable).toContain("Voz y tono de marca:");
    expect(piezas.sistema.variable).toContain("- Es Experta; no es Académica.");
    expect(piezas.mensajes[0].texto).toContain("Fila 1 ");
    expect(piezas.mensajes[0].texto).toContain("Fila 2 ");
    expect(piezas.mensajes[0].texto).not.toContain("Fila 3 ");
    // Rebanada 9 (RN-47 y RN-63): cada fila llega con su dolor y su escena, y
    // las reglas piden campos que se publican tal cual.
    expect(piezas.mensajes[0].texto).toContain("Dolor: El ruido no los deja estudiar");
    expect(piezas.mensajes[0].texto).toContain("Escena: En época de exámenes, en la mesa del fondo");
    // Rebanada B (RN-50, RN-51 y RN-67): y con su tipo, su intención y su fórmula.
    expect(piezas.mensajes[0].texto).toContain("  Tipo: VIDEO");
    expect(piezas.mensajes[0].texto).toContain("  Intención: Entretener (emocional: atrapa y se comparte, sin vender)");
    expect(piezas.mensajes[0].texto).toContain("  Fórmula: PAS (problema → agitación → solución)");
    expect((simulado.llamadas[1] as { sistema: { estable: string } }).sistema.estable).toContain(
      "Cada campo se publica tal cual",
    );
    const guardada = simulado.entregables.find((e) => e.capa === "MUESTRA");
    expect(guardada?.estado).toBe("BORRADOR");
    expect(guardada?.contenido).toEqual({
      vozTonoMarca: vozTonoMarcaEjemplo(),
      piezas: [piezaMuestra(1, "A"), piezaMuestra(2, "B")],
    });
  });

  it("RN-49: el flujo muestra primero la voz y tono de marca y después las piezas", async () => {
    simulado.respuesta = enDosLlamadas(vozTonoMarcaEjemplo(), [piezaMuestra(1, "A"), piezaMuestra(2, "B")]);
    const g = await generarCapa(P, "MUESTRA", null);
    const parciales: Record<string, unknown>[] = [];
    for await (const parcial of g.flujo) parciales.push(parcial as Record<string, unknown>);
    await g.resultado;
    expect(parciales[0]).toEqual({ vozTonoMarca: vozTonoMarcaEjemplo() });
    expect(parciales.at(-1)).toMatchObject({ vozTonoMarca: vozTonoMarcaEjemplo(), piezas: [{ fila: 1 }, { fila: 2 }] });
  });

  it("RN-49: una muestra a la que le falta una combinación no se guarda", async () => {
    simulado.respuesta = enDosLlamadas(vozTonoMarcaEjemplo(), [piezaMuestra(1, "A")]);
    const eventos = await leerEventos(transmitirCapa(P, "MUESTRA", null));
    expect((eventos.at(-1) as { mensaje: string }).mensaje).toContain("Falta la pieza de la fila 2.");
    expect(simulado.guardados).toHaveLength(0);
  });

  it("RN-51: una muestra con una pieza de otro tipo que su fila no se guarda", async () => {
    const texto = { ...piezaMuestra(2, "B"), formato: { tipo: "TEXTO" as const } };
    simulado.respuesta = enDosLlamadas(vozTonoMarcaEjemplo(), [piezaMuestra(1, "A"), texto]);
    const eventos = await leerEventos(transmitirCapa(P, "MUESTRA", null));
    expect((eventos.at(-1) as { mensaje: string }).mensaje).toContain(
      "La pieza de la fila 2 es de tipo TEXTO, pero su fila pide VIDEO.",
    );
    expect(simulado.guardados).toHaveLength(0);
  });

  it("RN-51: una muestra guardada con idea central se sigue leyendo y el campo se ignora", async () => {
    const vieja = { ...piezaMuestra(1, "A"), ideaCentral: "El café se tuesta cada martes" };
    simulado.entregables.push(entregable("MUESTRA", "APROBADA", { vozTonoMarca: vozTonoMarcaEjemplo(), piezas: [vieja] }));
    const capa = (await estadoPlan(P)).capas.find((c) => c.capa === "MUESTRA");
    expect(capa?.estado).toBe("APROBADA");
    expect((capa?.contenido as { piezas: object[] }).piezas[0]).not.toHaveProperty("ideaCentral");
  });

  it("RN-49: una muestra cuya pieza usa una frase prohibida de su voz y tono no se guarda", async () => {
    const pieza = { ...piezaMuestra(2, "B"), cuerpo: "Se lo explico sencillo: el café es fresco." };
    simulado.respuesta = enDosLlamadas(vozTonoMarcaEjemplo(), [piezaMuestra(1, "A"), pieza]);
    const eventos = await leerEventos(transmitirCapa(P, "MUESTRA", null));
    expect((eventos.at(-1) as { mensaje: string }).mensaje).toContain(
      "La pieza de la fila 2 usa la frase prohibida «se lo explico sencillo».",
    );
    expect(simulado.guardados).toHaveLength(0);
  });

  it("RN-55: una voz y tono que cita un dato ajeno o no ajusta cada buyer persona no pide las piezas ni se guarda", async () => {
    const vozTonoMarca = { ...vozTonoMarcaEjemplo(["Otra persona"]), ritmo: { texto: "Frases cortas", origen: ["objetivos.meta"] } };
    simulado.respuesta = enDosLlamadas(vozTonoMarca, [piezaMuestra(1, "A"), piezaMuestra(2, "B")]);
    const eventos = await leerEventos(transmitirCapa(P, "MUESTRA", null));
    const mensaje = (eventos.at(-1) as { mensaje: string }).mensaje;
    expect(mensaje).toContain("La voz y tono de marca cita un dato que no existe en ritmo: objetivos.meta.");
    expect(mensaje).toContain("La voz y tono de marca no trae el ajuste de la persona «Laura».");
    expect(simulado.llamadas).toHaveLength(1);
    expect(simulado.guardados).toHaveLength(0);
  });

  // Datos para regenerar tramos: 4 semanas de 1 pieza, una etapa por semana.
  const conCalendario = () =>
    simulado.datos.push(
      dato("situacion.tieneClientes", "AUN_NO"),
      dato("objetivos.plazoPlan", { min: 1, max: 1 }),
      dato("accion.frecuencia", { min: 1, max: 2 }),
    );
  const muestraAprobada = () =>
    entregable("MUESTRA", "APROBADA", { vozTonoMarca: vozTonoMarcaEjemplo(), piezas: [piezaMuestra(1, "A")] });

  it("RN-43 y RN-66: regenerar un tramo cuya fila usa la muestra la deja desactualizada", async () => {
    conCalendario();
    simulado.entregables.push(muestraAprobada());
    simulado.respuesta = { valor: { filas: [fila(1, "ALCANCE")] } };
    await (await generarTramo(P, "ALCANCE", null)).resultado;
    expect(simulado.entregables.find((e) => e.capa === "MUESTRA")?.estado).toBe("DESACTUALIZADA");
    expect(simulado.guardados[0]).toMatchObject({ indices: [0], desactualizarMuestra: true, todasLasPiezas: false });
  });

  it("RN-66: regenerar un tramo que la muestra no usa solo desactualiza sus piezas", async () => {
    conCalendario();
    simulado.entregables.push(muestraAprobada());
    simulado.respuesta = { valor: { filas: [fila(2, "INTERACCION")] } };
    await (await generarTramo(P, "INTERACCION", null)).resultado;
    expect(simulado.entregables.find((e) => e.capa === "MUESTRA")?.estado).toBe("APROBADA");
    expect(simulado.guardados[0]).toMatchObject({ indices: [1], desactualizarMuestra: false, todasLasPiezas: false });
  });

  it("RN-66: el primer tramo de un proyecto con esqueleto de antes desactualiza la muestra y todas las piezas", async () => {
    conCalendario();
    simulado.tramos = [];
    simulado.entregables.push(muestraAprobada(), entregable("ESQUELETO", "APROBADA", { filas: [] }));
    simulado.respuesta = { valor: { filas: [fila(2, "INTERACCION")] } };
    await (await generarTramo(P, "INTERACCION", null)).resultado;
    expect(simulado.guardados[0]).toMatchObject({ desactualizarMuestra: true, todasLasPiezas: true });
  });

  it("RN-50: el estado agrupa las filas por mes y cuenta las que faltan por redactar", async () => {
    simulado.entregables.push(
      entregable("MUESTRA", "APROBADA", { vozTonoMarca: vozTonoMarcaEjemplo(), piezas: [piezaMuestra(1, "A")] }),
    );
    simulado.piezas = [
      { id: `p0`, indiceFila: 0, mes: 1, contenido: piezaMuestra(1, "A"), origen: ["estrategia.tonoMarca"], estado: "REDACTADA", intentosReescritura: 0, ultimoChequeo: null },
      { id: `p1`, indiceFila: 1, mes: 1, contenido: piezaMuestra(2, "B"), origen: [], estado: "DESACTUALIZADA", intentosReescritura: 0, ultimoChequeo: null },
    ];
    const e = await estadoPlan(P);
    expect(e.puedeRedactar).toBe(true);
    expect(e.meses.map((m) => [m.mes, m.filas.length, m.porRedactar])).toEqual([
      [1, 3, 2],
      [2, 1, 1],
    ]);
    expect(e.meses[0].filas[0].pieza?.origen).toEqual(["estrategia.tonoMarca"]);
    // RN-61: la fila trae su N°; sin la frecuencia de publicación, el día es la semana.
    expect(e.meses[0].filas[0].fila).toMatchObject({ numero: 1, dia: "S1" });
  });

  it("RN-52: el estado cuenta las piezas por revisar y muestra el último chequeo", async () => {
    simulado.entregables.push(
      entregable("MUESTRA", "APROBADA", { vozTonoMarca: vozTonoMarcaEjemplo(), piezas: [piezaMuestra(1, "A")] }),
    );
    const chequeo = { intento: 1, aprobado: false, problemas: ["No corresponde a su etapa."] };
    simulado.piezas = [
      { id: "p0", indiceFila: 0, mes: 1, contenido: piezaMuestra(1, "A"), origen: [], estado: "REDACTADA", intentosReescritura: 0, ultimoChequeo: null },
      { id: "p1", indiceFila: 1, mes: 1, contenido: piezaMuestra(2, "B"), origen: [], estado: "REVISION_HUMANA", intentosReescritura: 1, ultimoChequeo: chequeo },
    ];
    const e = await estadoPlan(P);
    expect(e.meses[0].porRevisar).toBe(1);
    expect(e.meses[0].filas[1].pieza).toMatchObject({ estado: "REVISION_HUMANA", intentosReescritura: 1, chequeo });
  });
});
