// RN-73: sin red ni base de datos. La puerta de IA, la BD y la entrevista
// están simuladas con una memoria local.
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { EntregableGuardado } from "@/src/bd/entregables";
import type { PiezaGuardada } from "@/src/bd/piezas";
import type { DatoGuardado } from "@/src/dominio/tipos";

type Respuesta = { valor: object } | { error: Error };

const simulado = vi.hoisted(() => ({
  completa: true,
  entregables: [] as EntregableGuardado[],
  datos: [] as DatoGuardado[],
  piezas: [] as PiezaGuardada[],
  respuesta: null as Respuesta | null,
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
    simulado.entregables.push({
      capa: p.capa,
      contenido: p.contenido,
      estado: "BORRADOR",
      instruccion: p.instruccion,
      aprobadoEn: null,
    });
  },
  aprobarEntregable: async (_p: string, capa: string, ahora: Date) => {
    simulado.entregables = simulado.entregables.map((e) =>
      e.capa === capa ? { ...e, estado: "APROBADA" as const, aprobadoEn: ahora } : e,
    );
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
    const resultado = "error" in r ? Promise.reject(r.error) : Promise.resolve({ valor: r.valor, consumo });
    resultado.catch(() => {});
    return { flujo: flujo(), resultado };
  },
}));

const { aprobarCapa, estadoPlan, generarCapa, transmitirCapa } = await import("./plan");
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
};

const PERSONAS = {
  personas: [
    {
      nombre: "Laura",
      descripcion: "Estudiante",
      necesidades: ["Un lugar para estudiar"],
      dolores: ["Ruido"],
      objeciones: ["Precio"],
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
    expect(simulado.llamadas[0]).toMatchObject({ tarea: "plan.ficha", versionPrompt: "plan.ficha@2" });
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

function dato(clave: string, valor: DatoGuardado["valor"], cita = "x"): DatoGuardado {
  return { id: clave, clave, estado: "RESPONDIDO", valor, cita, tentativo: false, mensajeOrigenId: "m1", creadoEn: new Date() };
}

const indicador = { nombre: "Mensajes", meta: "20 al mes", herramienta: "Instagram", frecuenciaRevision: "Mensual" };
const etapaEmbudo = (etapa: string, semana: number, peso: number) => ({
  etapa,
  semanaInicio: semana,
  semanaFin: semana,
  peso,
  queSeBusca: "Que lo conozcan",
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
  canal: "Instagram",
  formato: "Reel",
  tema: "Origen del café",
  objetivo: "Que lo conozcan",
  llamadoAccion: "Síguenos",
});
const ESQUELETO = {
  filas: [fila(1, "ALCANCE"), fila(2, "INTERACCION"), fila(3, "CONVERSION"), fila(4, "FIDELIZACION")],
};

describe("embudo y esqueleto", () => {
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

  it("RN-47: el esqueleto recibe la tabla de semanas y se guarda si cumple", async () => {
    simulado.entregables.push(entregable("EMBUDO", "APROBADA", EMBUDO));
    simulado.respuesta = { valor: ESQUELETO };
    await (await generarCapa(P, "ESQUELETO", null)).resultado;
    const llamada = simulado.llamadas[0] as { tarea: string; sistema: { variable: string } };
    expect(llamada.tarea).toBe("plan.esqueleto");
    expect(llamada.sistema.variable).toContain("Semana 2: 1 piezas; etapas activas: INTERACCION (peso 30)");
    expect(llamada.sistema.variable).toContain("La semana 1 empieza en: el 15 de enero.");
    expect(llamada.sistema.variable).toContain("El negocio todavía no tiene clientes.");
    expect(llamada.sistema.variable).toContain("Meta: 20 al mes");
    expect(simulado.entregables.find((e) => e.capa === "ESQUELETO")?.estado).toBe("BORRADOR");
  });

  it("RN-47: un esqueleto que no respeta la frecuencia no se guarda", async () => {
    simulado.entregables.push(entregable("EMBUDO", "APROBADA", EMBUDO));
    simulado.respuesta = { valor: { filas: ESQUELETO.filas.slice(0, 3) } };
    const g = await generarCapa(P, "ESQUELETO", null);
    await expect(g.resultado).rejects.toThrow("La semana 4 tiene 0 piezas y debe tener 1.");
    expect(simulado.guardados).toHaveLength(0);
  });

  it("RN-47: sin la frecuencia, el esqueleto no se genera ni gasta", async () => {
    simulado.datos = simulado.datos.filter((d) => d.clave !== "accion.frecuencia");
    simulado.entregables.push(entregable("EMBUDO", "APROBADA", EMBUDO));
    simulado.respuesta = { valor: ESQUELETO };
    await expect(generarCapa(P, "ESQUELETO", null)).rejects.toThrow("Faltan datos de la entrevista");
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
const piezaMuestra = (filaNumero: number, gancho: string) => ({
  fila: filaNumero,
  ideaCentral: "El café se tuesta cada martes",
  gancho,
  cuerpo: "Cuerpo",
  cta: "Síguenos",
  hashtags: ["#cafe"],
  formato: { tipo: "TEXTO" as const },
});

describe("muestra (capa 5)", () => {
  beforeEach(() => {
    simulado.datos = [dato("estrategia.tonoMarca", "Cercano y alegre", "hablamos como amigos")];
    simulado.entregables = [
      entregable("FICHA", "APROBADA", FICHA),
      entregable("PERSONAS", "APROBADA", PERSONAS),
      entregable("EMBUDO", "APROBADA", EMBUDO),
      entregable("ESQUELETO", "APROBADA", ESQUELETO_MIXTO),
    ];
  });

  it("RN-49: pide una pieza por canal y formato, con los datos de la marca, y la guarda", async () => {
    simulado.respuesta = { valor: { piezas: [piezaMuestra(1, "A"), piezaMuestra(2, "B")] } };
    await (await generarCapa(P, "MUESTRA", null)).resultado;
    const llamada = simulado.llamadas[0] as { tarea: string; sistema: { variable: string }; mensajes: { texto: string }[] };
    expect(llamada.tarea).toBe("plan.muestras");
    expect(llamada.sistema.variable).toContain('Cita del dueño: "hablamos como amigos"');
    expect(llamada.mensajes[0].texto).toContain("Fila 1 ");
    expect(llamada.mensajes[0].texto).toContain("Fila 2 ");
    expect(llamada.mensajes[0].texto).not.toContain("Fila 3 ");
    expect(simulado.entregables.find((e) => e.capa === "MUESTRA")?.estado).toBe("BORRADOR");
  });

  it("RN-49: una muestra a la que le falta una combinación no se guarda", async () => {
    simulado.respuesta = { valor: { piezas: [piezaMuestra(1, "A")] } };
    const eventos = await leerEventos(transmitirCapa(P, "MUESTRA", null));
    expect((eventos.at(-1) as { mensaje: string }).mensaje).toContain("Falta la pieza de la fila 2.");
    expect(simulado.guardados).toHaveLength(0);
  });

  it("RN-43: regenerar el esqueleto deja desactualizada la muestra", async () => {
    simulado.datos.push(
      dato("situacion.tieneClientes", "AUN_NO"),
      dato("objetivos.plazoPlan", { min: 1, max: 1 }),
      dato("accion.frecuencia", { min: 1, max: 2 }),
    );
    simulado.entregables.push(entregable("MUESTRA", "APROBADA", { piezas: [piezaMuestra(1, "A")] }));
    simulado.respuesta = { valor: ESQUELETO };
    await (await generarCapa(P, "ESQUELETO", null)).resultado;
    expect(simulado.entregables.find((e) => e.capa === "MUESTRA")?.estado).toBe("DESACTUALIZADA");
  });

  it("RN-50: el estado agrupa las filas por mes y cuenta las que faltan por redactar", async () => {
    simulado.entregables.push(entregable("MUESTRA", "APROBADA", { piezas: [] }));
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
  });

  it("RN-52: el estado cuenta las piezas por revisar y muestra el último chequeo", async () => {
    simulado.entregables.push(entregable("MUESTRA", "APROBADA", { piezas: [] }));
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
