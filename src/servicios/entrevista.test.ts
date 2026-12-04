// RN-73: sin red ni base de datos. La puerta de IA y la BD están simuladas
// con una memoria local.
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MensajeEntrevista, PreguntaLista } from "@/src/bd/mensajes";
import type { PropositoGuardado } from "@/src/bd/propositos";
import type { DatoGuardado, DatoNuevo, Fase } from "@/src/dominio/tipos";

type Respuesta = { valor: unknown } | { error: Error };

const simulado = vi.hoisted(() => ({
  mensajes: [] as MensajeEntrevista[],
  datos: [] as DatoGuardado[],
  // Fase con la que se guardó cada dato, por id (RN-22).
  faseDato: {} as Record<string, Fase>,
  propositos: {} as Partial<Record<Fase, PropositoGuardado>>,
  extracciones: [] as Respuesta[],
  preguntas: [] as Respuesta[],
  llamadasExtraer: [] as Record<string, unknown>[],
  llamadasPregunta: [] as Record<string, unknown>[],
  trato: "USTED" as "USTED" | "TU",
  reloj: 0,
}));

function ahora(): Date {
  simulado.reloj += 1;
  return new Date(2026, 0, 1, 0, 0, 0, simulado.reloj);
}

vi.mock("@/src/bd/proyectos", () => ({
  obtenerProyecto: async (id: string) => ({ id, nombre: "Prueba", tratoEntrevista: simulado.trato }),
}));
vi.mock("@/src/bd/llamadas-ia", () => ({ sumarCostoProyecto: async () => 4_000_000 }));
vi.mock("@/src/config/entorno", () => ({
  obtenerEntorno: () => ({ TOPE_USD_POR_PROYECTO: 5 }),
}));
vi.mock("@/src/bd/mensajes", () => {
  const nuevo = (p: Partial<MensajeEntrevista>): string => {
    const id = `m${simulado.mensajes.length + 1}`;
    simulado.mensajes.push({
      id,
      rol: "ASISTENTE",
      estado: "LISTO",
      fase: "SITUACION",
      texto: "",
      claves: [],
      sugerencias: [],
      sugerenciasUsadas: [],
      avisos: [],
      estadoExtraccion: null,
      creadoEn: ahora(),
      ...p,
    });
    return id;
  };
  const buscar = (id: string) => simulado.mensajes.find((m) => m.id === id)!;
  return {
    listarMensajesFase: async (_p: string, fase: Fase) =>
      simulado.mensajes.filter((m) => m.fase === fase).map((m) => ({ ...m })),
    fasesConMensajes: async () => [...new Set(simulado.mensajes.map((m) => m.fase))],
    crearPreguntaFija: async (_p: string, fase: Fase, q: Omit<PreguntaLista, "avisos">) =>
      nuevo({ fase, texto: q.texto, claves: q.claves, sugerencias: q.sugerencias }),
    crearPreguntaGenerando: async (_p: string, fase: Fase) => nuevo({ fase, estado: "GENERANDO" }),
    completarPregunta: async (id: string, q: PreguntaLista) => {
      Object.assign(buscar(id), { ...q, estado: "LISTO" });
    },
    marcarMensajeError: async (id: string) => {
      buscar(id).estado = "ERROR";
    },
    crearRespuesta: async (
      _p: string,
      fase: Fase,
      texto: string,
      sugerenciasUsadas: number[],
      estadoExtraccion: MensajeEntrevista["estadoExtraccion"],
    ) => nuevo({ fase, rol: "USUARIO", texto, sugerenciasUsadas, estadoExtraccion }),
    marcarExtraccion: async (id: string, estado: MensajeEntrevista["estadoExtraccion"]) => {
      buscar(id).estadoExtraccion = estado;
    },
  };
});
vi.mock("@/src/bd/datos-estructurados", () => ({
  listarDatosProyecto: async () => [...simulado.datos],
  guardarDatos: async (_p: string, fase: Fase, mensajeOrigenId: string, datos: DatoNuevo[]) => {
    for (const d of datos) {
      const id = `d${simulado.datos.length + 1}`;
      simulado.datos.push({ ...d, id, mensajeOrigenId, creadoEn: ahora() });
      simulado.faseDato[id] = fase;
    }
  },
}));
vi.mock("@/src/bd/propositos", () => ({
  obtenerProposito: async (_p: string, fase: Fase) => simulado.propositos[fase] ?? null,
  listarPropositos: async () =>
    Object.entries(simulado.propositos).map(([fase, p]) => ({ ...p, fase: fase as Fase })),
}));

const consumo = { entrada: 1, salida: 1, escrituraCache: 0, lecturaCache: 0, costoMicroUsd: 100, llamadaIaId: "l1" };

vi.mock("@/src/ia/puerta", () => ({
  generarEstructurado: async (p: Record<string, unknown>) => {
    simulado.llamadasExtraer.push(p);
    const r = simulado.extracciones.shift();
    if (!r) throw new Error("No hay extracción simulada");
    if ("error" in r) throw r.error;
    return { valor: r.valor, consumo };
  },
  transmitirEstructurado: async (p: Record<string, unknown>) => {
    simulado.llamadasPregunta.push(p);
    const siguiente = simulado.preguntas.shift();
    if (!siguiente) throw new Error("No hay pregunta simulada");
    const r: Respuesta = siguiente;
    async function* flujo() {
      if ("valor" in r) yield r.valor;
    }
    const resultado = "error" in r ? Promise.reject(r.error) : Promise.resolve({ valor: r.valor, consumo });
    resultado.catch(() => {});
    return { flujo: flujo(), resultado };
  },
}));

const {
  continuarEntrevista,
  estadoEntrevista,
  extraerDatos,
  iniciarEntrevista,
  procesarNoSe,
  procesarRespuesta,
  reprocesarPendientes,
  siguientePregunta,
  transmitirTurno,
} = await import("./entrevista");
const { ErrorRechazoIa, ErrorRespuestaTruncada } = await import("@/src/ia/errores");
const { crearEsquemaSiguientePregunta } = await import("@/src/ia/esquemas/entrevista-siguiente-pregunta");

const P = "proyecto-1";

const extraccionAunNo = {
  valor: {
    datos: [{ clave: "situacion.tieneClientes", estado: "RESPONDIDO", valor: "AUN_NO", cita: "Todavía no", tentativo: false }],
  },
};
const preguntaProductos = {
  valor: {
    claves: ["situacion.productos"],
    pregunta: "¿Qué vende o venderá principalmente?",
    sugerencias: ["Café y pasteles", "Almuerzos", "Bebidas frías"],
  },
};

beforeEach(() => {
  simulado.mensajes = [];
  simulado.datos = [];
  simulado.faseDato = {};
  simulado.propositos = {};
  simulado.extracciones = [];
  simulado.preguntas = [];
  simulado.llamadasExtraer = [];
  simulado.llamadasPregunta = [];
  simulado.trato = "USTED";
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("iniciarEntrevista", () => {
  it("RN-14: guarda la primera pregunta fija según el trato, sin IA, una sola vez", async () => {
    simulado.trato = "TU";
    await iniciarEntrevista(P);
    await iniciarEntrevista(P);
    expect(simulado.mensajes).toHaveLength(1);
    expect(simulado.mensajes[0]).toMatchObject({
      rol: "ASISTENTE",
      texto: "Para empezar, ¿tu negocio ya tiene clientes?",
      claves: ["situacion.tieneClientes"],
    });
    expect(simulado.mensajes[0].sugerencias).toHaveLength(3);
    expect(simulado.llamadasExtraer).toHaveLength(0);
    expect(simulado.llamadasPregunta).toHaveLength(0);
  });
});

describe("turno normal", () => {
  it("RN-15: guarda la respuesta, extrae con cita y transmite la siguiente pregunta con sus avisos", async () => {
    await iniciarEntrevista(P);
    simulado.extracciones.push(extraccionAunNo);
    const r = await procesarRespuesta(P, "Todavía no, abro en marzo.", [1]);
    expect(r.extraccion).toBe("OK");
    expect(simulado.mensajes[1]).toMatchObject({ rol: "USUARIO", sugerenciasUsadas: [1], estadoExtraccion: "OK" });
    expect(simulado.datos).toMatchObject([{ clave: "situacion.tieneClientes", valor: "AUN_NO", cita: "Todavía no", tentativo: false }]);

    simulado.preguntas.push({
      valor: { ...preguntaProductos.valor, sugerencias: ["Mi embudo", "Almuerzos", "Bebidas"] },
    });
    const s = await siguientePregunta(P);
    if (s.tipo !== "pregunta") throw new Error("se esperaba una pregunta");
    const parciales = await Array.fromAsync(s.flujo);
    expect(parciales.length).toBeGreaterThan(0);
    const guardada = await s.resultado;
    expect(guardada.avisos).toEqual(['Jerga en la sugerencia 1: "embudo"']);
    expect(simulado.mensajes[2]).toMatchObject({ estado: "LISTO", claves: ["situacion.productos"] });
  });

  it("RN-20: con AUN_NO, las claves permitidas no incluyen ventas ni clientes que vuelven", async () => {
    await iniciarEntrevista(P);
    simulado.extracciones.push(extraccionAunNo);
    await procesarRespuesta(P, "Todavía no.");
    simulado.preguntas.push(preguntaProductos);
    await siguientePregunta(P);
    const prompt = JSON.stringify(simulado.llamadasPregunta[0].sistema);
    expect(prompt).not.toContain("situacion.ventasMes (");
    expect(prompt).not.toContain("situacion.clientesQueRepiten (");
    expect(prompt).toContain("situacion.productos (");
  });
});

describe("fallos de la extracción", () => {
  it("RN-23: si la extracción falla dos veces, el mensaje queda SIN_EXTRAER y la entrevista sigue", async () => {
    await iniciarEntrevista(P);
    simulado.extracciones.push({ error: new ErrorRespuestaTruncada("entrevista.extraer") });
    simulado.extracciones.push({ error: new Error("JSON que no cumple el esquema") });
    const r = await procesarRespuesta(P, "Sí, pocos.");
    expect(r.extraccion).toBe("SIN_EXTRAER");
    expect(simulado.llamadasExtraer).toHaveLength(2);
    expect(simulado.mensajes[1].estadoExtraccion).toBe("SIN_EXTRAER");

    simulado.preguntas.push(preguntaProductos);
    const s = await siguientePregunta(P);
    expect(s.tipo).toBe("pregunta");
  });

  it("RN-23: si falla una vez y el reintento sale bien, queda OK", async () => {
    await iniciarEntrevista(P);
    simulado.extracciones.push({ error: new ErrorRechazoIa("entrevista.extraer") }, extraccionAunNo);
    expect((await procesarRespuesta(P, "Todavía no.")).extraccion).toBe("OK");
  });

  it("RN-23: reprocesarPendientes vuelve a extraer los mensajes SIN_EXTRAER", async () => {
    await iniciarEntrevista(P);
    simulado.extracciones.push({ error: new Error("caída") }, { error: new Error("caída") });
    await procesarRespuesta(P, "Todavía no.");
    simulado.extracciones.push(extraccionAunNo);
    expect(await reprocesarPendientes(P)).toEqual({ reprocesados: 1, siguenPendientes: 0 });
    expect(simulado.mensajes[1].estadoExtraccion).toBe("OK");
    expect(simulado.datos).toHaveLength(1);
  });
});

describe("citas", () => {
  it("RN-22: descarta los datos con cita inválida o valor fuera del tipo", async () => {
    simulado.extracciones.push({
      valor: {
        datos: [
          { clave: "situacion.productos", estado: "RESPONDIDO", valor: ["café"], cita: "café de origen", tentativo: false },
          { clave: "situacion.competidores", estado: "RESPONDIDO", valor: ["Juan Valdez"], cita: "Juan Valdez", tentativo: false },
          { clave: "situacion.tieneClientes", estado: "RESPONDIDO", valor: "MUCHOS", cita: "café", tentativo: false },
        ],
      },
    });
    const r = await extraerDatos({
      proyectoId: P,
      pregunta: "¿Qué vende?",
      claves: ["situacion.productos"],
      respuesta: "Vendo Café de Origen.",
    });
    expect(r.datos.map((d) => d.clave)).toEqual(["situacion.productos"]);
    expect(r.descartados.map((d) => d.clave)).toEqual(["situacion.competidores", "situacion.tieneClientes"]);
  });
});

describe("dudas y observaciones", () => {
  it("RN-22: guarda tentativo solo en datos respondidos", async () => {
    simulado.extracciones.push({
      valor: {
        datos: [
          { clave: "situacion.clienteDeseado", estado: "RESPONDIDO", valor: "oficinistas", cita: "quizá a oficinistas", tentativo: true },
          { clave: "situacion.seguidores", estado: "DESCONOCIDO", valor: null, cita: "ni idea", tentativo: true },
        ],
      },
    });
    const r = await extraerDatos({
      proyectoId: P,
      pregunta: "¿A quién le gustaría venderle?",
      claves: ["situacion.clienteDeseado"],
      respuesta: "Quizá a oficinistas, de seguidores ni idea.",
    });
    expect(r.datos.map((d) => [d.clave, d.tentativo])).toEqual([
      ["situacion.clienteDeseado", true],
      ["situacion.seguidores", false],
    ]);
  });

  it("RN-22: las observaciones de varios turnos se acumulan", async () => {
    const obs = (texto: string) => ({
      valor: {
        datos: [{ clave: "situacion.observaciones", estado: "RESPONDIDO", valor: [texto], cita: texto, tentativo: false }],
      },
    });
    await iniciarEntrevista(P);
    simulado.extracciones.push(obs("lo maneja mi sobrino"));
    await procesarRespuesta(P, "lo maneja mi sobrino");
    simulado.preguntas.push(preguntaProductos);
    const s = await siguientePregunta(P);
    if (s.tipo !== "pregunta") throw new Error("se esperaba una pregunta");
    await s.resultado;
    simulado.extracciones.push(obs("depende del producto"));
    await procesarRespuesta(P, "depende del producto");
    expect(simulado.datos.at(-1)?.valor).toEqual(["lo maneja mi sobrino", "depende del producto"]);
  });
});

describe("No sé", () => {
  it("RN-12: guarda la respuesta y deja DESCONOCIDO las claves preguntadas, sin IA", async () => {
    await iniciarEntrevista(P);
    simulado.extracciones.push({
      valor: { datos: [{ clave: "situacion.tieneClientes", estado: "RESPONDIDO", valor: "ESTABLES", cita: "Sí", tentativo: false }] },
    });
    await procesarRespuesta(P, "Sí, muchos.");
    simulado.preguntas.push({
      valor: { claves: ["situacion.seguidores"], pregunta: "¿Cuántos seguidores tiene?", sugerencias: ["a", "b", "c"] },
    });
    const s = await siguientePregunta(P);
    if (s.tipo !== "pregunta") throw new Error("se esperaba una pregunta");
    await s.resultado;

    await procesarNoSe(P);
    expect(simulado.llamadasExtraer).toHaveLength(1);
    expect(simulado.mensajes.at(-1)).toMatchObject({ rol: "USUARIO", texto: "No sé" });
    expect(simulado.datos.at(-1)).toMatchObject({
      clave: "situacion.seguidores",
      estado: "DESCONOCIDO",
      cita: "No sé",
    });

    // RN-12: en el turno siguiente se puede repreguntar una vez, marcada como tal.
    simulado.preguntas.push(preguntaProductos);
    await siguientePregunta(P);
    const variable = String((simulado.llamadasPregunta.at(-1)?.sistema as { variable: string }).variable);
    expect(variable).toMatch(/situacion\.seguidores .*ya dijo que no lo sabe/);
  });

  it("RN-12: no se puede usar si no hay una pregunta esperando respuesta", async () => {
    await expect(procesarNoSe(P)).rejects.toThrow("no ha empezado");
  });
});

describe("cierre", () => {
  it("RN-16: con la fase cerrada no llama a Sonnet", async () => {
    await iniciarEntrevista(P);
    // Todas las obligatorias resueltas: AUN_NO + el resto NO_APLICA.
    simulado.extracciones.push({
      valor: {
        datos: [
          { clave: "situacion.tieneClientes", estado: "RESPONDIDO", valor: "AUN_NO", cita: "no", tentativo: false },
          ...[
            "situacion.productos",
            "situacion.ticketPromedio",
            "situacion.clienteDeseado",
            "situacion.problemaClientes",
            "situacion.preocupacionesCompra",
            "situacion.competidores",
            "situacion.canalesActuales",
            "situacion.seguidores",
            "situacion.interaccionesMes",
          ].map((clave) => ({ clave, estado: "NO_APLICA", valor: null, cita: "no", tentativo: false })),
        ],
      },
    });
    await procesarRespuesta(P, "no");
    const s = await siguientePregunta(P);
    expect(s).toEqual({ tipo: "cerrada", motivo: "TODO_RESUELTO" });
    expect(simulado.llamadasPregunta).toHaveLength(0);
  });
});

describe("fallos de la pregunta", () => {
  it("RN-23: si la pregunta llega truncada o rechazada, el mensaje queda en ERROR y se puede reintentar", async () => {
    await iniciarEntrevista(P);
    simulado.extracciones.push(extraccionAunNo);
    await procesarRespuesta(P, "Todavía no.");

    simulado.preguntas.push({ error: new ErrorRespuestaTruncada("entrevista.siguientePregunta") });
    const s1 = await siguientePregunta(P);
    if (s1.tipo !== "pregunta") throw new Error("se esperaba una pregunta");
    await expect(s1.resultado).rejects.toBeInstanceOf(ErrorRespuestaTruncada);
    expect(simulado.mensajes.at(-1)?.estado).toBe("ERROR");

    simulado.preguntas.push({ error: new ErrorRechazoIa("entrevista.siguientePregunta") });
    const s2 = await siguientePregunta(P);
    if (s2.tipo !== "pregunta") throw new Error("se esperaba una pregunta");
    await expect(s2.resultado).rejects.toBeInstanceOf(ErrorRechazoIa);

    simulado.preguntas.push(preguntaProductos);
    const s3 = await siguientePregunta(P);
    if (s3.tipo !== "pregunta") throw new Error("se esperaba una pregunta");
    await s3.resultado;
    expect(simulado.mensajes.filter((m) => m.rol === "USUARIO")).toHaveLength(1);
  });

  it("RN-15: el esquema rechaza claves no permitidas y cantidades equivocadas", () => {
    const esquema = crearEsquemaSiguientePregunta(["situacion.productos", "situacion.seguidores"]);
    const valida = { claves: ["situacion.productos"], pregunta: "¿Qué vende?", sugerencias: ["a", "b", "c"] };
    expect(esquema.safeParse(valida).success).toBe(true);
    expect(esquema.safeParse({ ...valida, claves: ["situacion.ventasMes"] }).success).toBe(false);
    expect(esquema.safeParse({ ...valida, claves: [] }).success).toBe(false);
    expect(
      esquema.safeParse({ ...valida, claves: ["situacion.productos", "situacion.seguidores", "situacion.productos"] })
        .success,
    ).toBe(false);
    expect(esquema.safeParse({ ...valida, sugerencias: ["a", "b"] }).success).toBe(false);
  });
});

describe("estadoEntrevista", () => {
  it("RN-74: avisa del gasto desde el 80 % del tope", async () => {
    await iniciarEntrevista(P);
    const e = await estadoEntrevista(P);
    expect(e.avisoGasto).toBe(true);
    expect(e.temas).toHaveLength(6);
  });

  it("RN-24: espera respuesta cuando hay una pregunta lista", async () => {
    await iniciarEntrevista(P);
    const e = await estadoEntrevista(P);
    expect(e.espera).toBe("RESPUESTA");
    expect(e.mensajes.at(-1)?.sugerencias).toHaveLength(3);
  });

  it("RN-24: una pregunta en curso se espera; si pasa el límite, se puede reintentar", async () => {
    await iniciarEntrevista(P);
    simulado.extracciones.push(extraccionAunNo);
    await procesarRespuesta(P, "Todavía no.");
    simulado.mensajes.push({
      ...simulado.mensajes[0],
      id: "generando",
      estado: "GENERANDO",
      creadoEn: ahora(),
    });
    const creada = simulado.mensajes.at(-1)!.creadoEn.getTime();
    expect((await estadoEntrevista(P, new Date(creada + 1000))).espera).toBe("GENERANDO");
    expect((await estadoEntrevista(P, new Date(creada + 3 * 60 * 1000))).espera).toBe("REINTENTAR");
  });

  it("RN-23: tras una pregunta fallida se puede reintentar y se cuentan las respuestas SIN_EXTRAER", async () => {
    await iniciarEntrevista(P);
    simulado.extracciones.push({ error: new Error("falla") }, { error: new Error("falla") });
    await procesarRespuesta(P, "Todavía no.");
    simulado.preguntas.push({ error: new ErrorRechazoIa("entrevista.siguientePregunta") });
    const s = await siguientePregunta(P);
    if (s.tipo !== "pregunta") throw new Error("se esperaba una pregunta");
    await expect(s.resultado).rejects.toThrow();
    const e = await estadoEntrevista(P);
    expect(e.espera).toBe("REINTENTAR");
    expect(e.sinExtraer).toBe(1);
  });
});

// Lee el flujo NDJSON de un turno y devuelve sus eventos.
async function eventosDe(flujo: ReadableStream<Uint8Array>) {
  const texto = await new Response(flujo).text();
  return texto
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => JSON.parse(l) as { tipo: string } & Record<string, unknown>);
}

describe("transmitirTurno", () => {
  it("RN-15: un turno normal anota, extrae y transmite la pregunta hasta guardarla", async () => {
    await iniciarEntrevista(P);
    simulado.extracciones.push(extraccionAunNo);
    simulado.preguntas.push(preguntaProductos);
    const eventos = await eventosDe(
      transmitirTurno(P, { tipo: "responder", texto: "Todavía no.", sugerenciasUsadas: [0] }),
    );
    expect(eventos.map((e) => e.tipo)).toEqual(["anotando", "extraccion", "primerTexto", "parcial", "fin"]);
    expect(eventos[1]).toMatchObject({ estado: "OK" });
    expect(eventos.at(-1)).toMatchObject({ pregunta: { pregunta: preguntaProductos.valor.pregunta } });
    expect(simulado.mensajes[1]).toMatchObject({ rol: "USUARIO", sugerenciasUsadas: [0] });
    expect(simulado.mensajes[2]).toMatchObject({ estado: "LISTO" });
  });

  it("RN-12: No sé no extrae con IA y pasa directo a la siguiente pregunta", async () => {
    await iniciarEntrevista(P);
    simulado.preguntas.push(preguntaProductos);
    const eventos = await eventosDe(transmitirTurno(P, { tipo: "noSe" }));
    expect(eventos.map((e) => e.tipo)).not.toContain("anotando");
    expect(eventos.at(-1)?.tipo).toBe("fin");
    expect(simulado.llamadasExtraer).toHaveLength(0);
  });

  it("RN-23: si la pregunta falla, el turno termina con un error y la respuesta queda guardada", async () => {
    await iniciarEntrevista(P);
    simulado.extracciones.push(extraccionAunNo);
    simulado.preguntas.push({ error: new ErrorRespuestaTruncada("entrevista.siguientePregunta") });
    const eventos = await eventosDe(
      transmitirTurno(P, { tipo: "responder", texto: "Todavía no.", sugerenciasUsadas: [] }),
    );
    expect(eventos.at(-1)?.tipo).toBe("error");
    expect(simulado.mensajes[1]).toMatchObject({ rol: "USUARIO", texto: "Todavía no." });

    simulado.preguntas.push(preguntaProductos);
    const reintento = await eventosDe(transmitirTurno(P, { tipo: "reintentar" }));
    expect(reintento.at(-1)?.tipo).toBe("fin");
  });

  it("RN-16: si la fase cierra, avisa el cierre sin llamar a Sonnet", async () => {
    await iniciarEntrevista(P);
    simulado.extracciones.push({
      valor: {
        datos: [
          { clave: "situacion.tieneClientes", estado: "RESPONDIDO", valor: "AUN_NO", cita: "no", tentativo: false },
          ...[
            "situacion.productos",
            "situacion.ticketPromedio",
            "situacion.clienteDeseado",
            "situacion.problemaClientes",
            "situacion.preocupacionesCompra",
            "situacion.competidores",
            "situacion.canalesActuales",
            "situacion.seguidores",
            "situacion.interaccionesMes",
          ].map((clave) => ({ clave, estado: "NO_APLICA", valor: null, cita: "no", tentativo: false })),
        ],
      },
    });
    const eventos = await eventosDe(
      transmitirTurno(P, { tipo: "responder", texto: "no", sugerenciasUsadas: [] }),
    );
    expect(eventos.at(-1)).toMatchObject({ tipo: "cerrada", motivo: "TODO_RESUELTO" });
    expect(simulado.llamadasPregunta).toHaveLength(0);
  });
});

const confirmado = (texto: string): PropositoGuardado => ({ texto, estado: "CONFIRMADO", confirmadoEn: new Date() });

// Empieza una fase como si la anterior ya estuviera confirmada (RN-25).
function empezarFase(fase: Fase, clave: string) {
  simulado.mensajes.push({
    id: `m${simulado.mensajes.length + 1}`,
    rol: "ASISTENTE",
    estado: "LISTO",
    fase,
    texto: "Primera pregunta",
    claves: [clave],
    sugerencias: ["a", "b", "c"],
    sugerenciasUsadas: [],
    avisos: [],
    estadoExtraccion: null,
    creadoEn: ahora(),
  });
}

function permitidasEn(llamada: Record<string, unknown>): string {
  const sistema = llamada.sistema as { variable: string };
  return sistema.variable.split("Claves permitidas en este turno:")[1];
}

describe("datos dichos en otra fase", () => {
  it("RN-22: el presupuesto dicho en Situación se guarda en Táctica y allá no se vuelve a preguntar", async () => {
    await iniciarEntrevista(P);
    simulado.extracciones.push({
      valor: {
        datos: [
          { clave: "situacion.tieneClientes", estado: "RESPONDIDO", valor: "ESTABLES", cita: "Sí", tentativo: false },
          {
            clave: "tactica.presupuestoMes",
            estado: "RESPONDIDO",
            valor: { min: 200000, max: 200000 },
            cita: "200.000 al mes",
            tentativo: false,
          },
        ],
      },
    });
    await procesarRespuesta(P, "Sí, y puedo invertir 200.000 al mes en publicidad.");
    const presupuesto = simulado.datos.find((d) => d.clave === "tactica.presupuestoMes")!;
    expect(simulado.faseDato[presupuesto.id]).toBe("TACTICA");
    const tieneClientes = simulado.datos.find((d) => d.clave === "situacion.tieneClientes")!;
    expect(simulado.faseDato[tieneClientes.id]).toBe("SITUACION");

    empezarFase("TACTICA", "tactica.canalesQuiere");
    simulado.extracciones.push({
      valor: {
        datos: [{ clave: "tactica.canalesQuiere", estado: "RESPONDIDO", valor: ["Instagram"], cita: "Instagram", tentativo: false }],
      },
    });
    await procesarRespuesta(P, "Instagram");
    simulado.preguntas.push({
      valor: { claves: ["tactica.quienProduce"], pregunta: "¿Quién hará el contenido?", sugerencias: ["Yo", "Mi hija", "Una agencia"] },
    });
    const s = await siguientePregunta(P);
    if (s.tipo !== "pregunta") throw new Error("se esperaba una pregunta");
    await s.resultado;
    const permitidas = permitidasEn(simulado.llamadasPregunta[0]);
    expect(permitidas).toContain("tactica.quienProduce");
    expect(permitidas).not.toContain("tactica.presupuestoMes");
    expect(simulado.mensajes.at(-1)).toMatchObject({ fase: "TACTICA" });
  });
});

describe("supuestos", () => {
  it("RN-12: «No sé» sobre cómo quiere sonar guarda SUPUESTO y no se vuelve a preguntar", async () => {
    empezarFase("ESTRATEGIA", "estrategia.tonoMarca");
    await procesarNoSe(P);
    expect(simulado.datos).toMatchObject([{ clave: "estrategia.tonoMarca", estado: "SUPUESTO", valor: null }]);
    expect(simulado.faseDato[simulado.datos[0].id]).toBe("ESTRATEGIA");
    simulado.preguntas.push({
      valor: { claves: ["estrategia.pilares"], pregunta: "¿De qué temas puede hablar?", sugerencias: ["a", "b", "c"] },
    });
    const s = await siguientePregunta(P);
    if (s.tipo !== "pregunta") throw new Error("se esperaba una pregunta");
    await s.resultado;
    expect(permitidasEn(simulado.llamadasPregunta[0])).not.toContain("estrategia.tonoMarca");
    const e = await estadoEntrevista(P);
    expect(e.temas.find((t) => t.id === "estilo")?.estado).toBe("PENDIENTE");
  });

  it("RN-12: un «no sé» extraído sobre una decisión también queda como SUPUESTO", async () => {
    empezarFase("ESTRATEGIA", "estrategia.tonoMarca");
    simulado.extracciones.push({
      valor: {
        datos: [{ clave: "estrategia.tonoMarca", estado: "DESCONOCIDO", valor: null, cita: "ni idea", tentativo: false }],
      },
    });
    await procesarRespuesta(P, "La verdad, ni idea.");
    expect(simulado.datos).toMatchObject([{ clave: "estrategia.tonoMarca", estado: "SUPUESTO" }]);
  });
});

describe("continuarEntrevista", () => {
  it("RN-25: no se continúa sin confirmar el propósito de la fase", async () => {
    await iniciarEntrevista(P);
    await expect(continuarEntrevista(P)).rejects.toThrow("confirmar");
    simulado.propositos.SITUACION = { texto: "Borrador", estado: "BORRADOR", confirmadoEn: null };
    await expect(continuarEntrevista(P)).rejects.toThrow("confirmar");
    expect(simulado.mensajes).toHaveLength(1);
  });

  it("RN-25: con Situación confirmada, empieza Objetivos con su primera pregunta fija", async () => {
    simulado.trato = "TU";
    await iniciarEntrevista(P);
    simulado.propositos.SITUACION = confirmado("Cafetería de barrio.");
    expect((await estadoEntrevista(P)).continuarCon).toBe("Objetivos");

    await continuarEntrevista(P);
    expect(simulado.mensajes.at(-1)).toMatchObject({
      fase: "OBJETIVOS",
      texto: "¿Qué es lo más importante que quieres lograr con este plan?",
      claves: ["objetivos.metaPrincipal"],
    });
    const e = await estadoEntrevista(P);
    expect(e).toMatchObject({ fase: "OBJETIVOS", nombreFase: "Objetivos", numeroFase: 2, totalFases: 6 });
    expect(e.proposito).toBeNull();
    expect(e.continuarCon).toBeNull();
    expect(e.anteriores).toEqual([
      { fase: "SITUACION", nombreFase: "Situación", texto: "Cafetería de barrio.", estado: "CONFIRMADO" },
    ]);
    expect(e.mensajes).toHaveLength(1);
  });

  it("RN-25: al confirmar Control la entrevista está completa y no hay a dónde continuar", async () => {
    empezarFase("CONTROL", "control.queMideHoy");
    simulado.propositos.CONTROL = confirmado("Revisa las ventas en la caja.");
    const e = await estadoEntrevista(P);
    expect(e).toMatchObject({ fase: "CONTROL", numeroFase: 6, completa: true, continuarCon: null });
    await expect(continuarEntrevista(P)).rejects.toThrow();
  });
});
