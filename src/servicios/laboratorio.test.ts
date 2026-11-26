// RN-73: sin red ni base de datos. La puerta y la BD están simuladas.
import { beforeEach, describe, expect, it, vi } from "vitest";

const simulado = vi.hoisted(() => ({
  llamada: undefined as unknown,
  errorAlLlamar: undefined as unknown,
  completados: [] as { id: string; contenido: unknown; llamadaIaId: string }[],
  conError: [] as string[],
  parametros: [] as Record<string, unknown>[],
}));

vi.mock("@/src/ia/puerta", () => ({
  transmitirEstructurado: async (p: Record<string, unknown>) => {
    simulado.parametros.push(p);
    if (simulado.errorAlLlamar) throw simulado.errorAlLlamar;
    return simulado.llamada;
  },
}));
vi.mock("@/src/bd/proyectos", () => ({
  buscarOCrearProyecto: async (nombre: string) => ({ id: "proyecto-lab", nombre }),
}));
vi.mock("@/src/bd/mensajes", () => ({
  crearMensaje: async () => "mensaje-1",
  completarMensaje: async (id: string, contenido: unknown, llamadaIaId: string) => {
    simulado.completados.push({ id, contenido, llamadaIaId });
  },
  marcarMensajeError: async (id: string) => {
    simulado.conError.push(id);
  },
  listarUltimosMensajes: async () => [],
}));

const { generarEjemplo } = await import("./laboratorio");

const final = { pregunta: "¿Qué vendes más?", sugerencias: ["Café", "Pan", "Tortas"] };
const consumo = {
  entrada: 10,
  salida: 20,
  escrituraCache: 0,
  lecturaCache: 0,
  costoMicroUsd: 220,
  llamadaIaId: "llamada-1",
};

async function* parciales() {
  yield {};
  yield { pregunta: "¿Qué" };
  yield { pregunta: "¿Qué vendes más?", sugerencias: ["Café"] };
  yield final;
}

async function leerEventos(flujo: ReadableStream<Uint8Array>) {
  const texto = await new Response(flujo).text();
  return texto
    .trim()
    .split("\n")
    .map((l) => JSON.parse(l) as { tipo: string; [clave: string]: unknown });
}

beforeEach(() => {
  simulado.llamada = undefined;
  simulado.errorAlLlamar = undefined;
  simulado.completados = [];
  simulado.conError = [];
  simulado.parametros = [];
});

describe("generarEjemplo", () => {
  it("RT-15: transmite los parciales, guarda el mensaje LISTO y termina con el costo", async () => {
    simulado.llamada = { flujo: parciales(), resultado: Promise.resolve({ valor: final, consumo }) };

    const eventos = await leerEventos(await generarEjemplo("medium"));

    expect(eventos[0]).toEqual({ tipo: "inicio", mensajeId: "mensaje-1" });
    expect(eventos.filter((e) => e.tipo === "parcial")).toHaveLength(4);
    expect(eventos.at(-1)).toEqual({
      tipo: "fin",
      mensajeId: "mensaje-1",
      valor: final,
      costoMicroUsd: 220,
    });
    expect(simulado.completados).toEqual([
      { id: "mensaje-1", contenido: final, llamadaIaId: "llamada-1" },
    ]);
    expect(simulado.parametros[0]).toMatchObject({ tarea: "lab.ejemplo", esfuerzo: "medium" });
  });

  it("RT-16: envía el tiempo hasta el primer texto una sola vez, antes del parcial con texto", async () => {
    simulado.llamada = { flujo: parciales(), resultado: Promise.resolve({ valor: final, consumo }) };

    const eventos = await leerEventos(await generarEjemplo("low"));

    const indices = eventos.flatMap((e, i) => (e.tipo === "primerTexto" ? [i] : []));
    expect(indices).toHaveLength(1);
    expect(eventos[indices[0]].ms).toEqual(expect.any(Number));
    expect(eventos[indices[0] + 1]).toEqual({ tipo: "parcial", valor: { pregunta: "¿Qué" } });
  });

  it("RT-15: guarda el mensaje aunque nadie lea el flujo (pestaña cerrada)", async () => {
    let terminar!: () => void;
    const resultado = new Promise((resolver) => {
      terminar = () => resolver({ valor: final, consumo });
    });
    simulado.llamada = { flujo: parciales(), resultado };

    const flujo = await generarEjemplo("low");
    await flujo.cancel(); // el navegador se fue
    terminar();
    await resultado;
    await vi.waitFor(() => expect(simulado.completados).toHaveLength(1));
    expect(simulado.conError).toHaveLength(0);
  });

  it("RT-15: si la IA falla, el mensaje queda ERROR y el flujo avisa", async () => {
    const falla = Promise.reject(new Error("respuesta truncada"));
    simulado.llamada = { flujo: parciales(), resultado: falla };

    const eventos = await leerEventos(await generarEjemplo("low"));

    expect(eventos.at(-1)).toEqual({ tipo: "error", mensaje: "respuesta truncada" });
    expect(simulado.conError).toEqual(["mensaje-1"]);
    expect(simulado.completados).toHaveLength(0);
  });

  it("RN-71: si el tope bloquea la llamada, el mensaje queda ERROR sin transmitir nada", async () => {
    simulado.errorAlLlamar = new Error("Tope de gasto alcanzado");

    const eventos = await leerEventos(await generarEjemplo("high"));

    expect(eventos).toEqual([
      { tipo: "inicio", mensajeId: "mensaje-1" },
      { tipo: "error", mensaje: "Tope de gasto alcanzado" },
    ]);
    expect(simulado.conError).toEqual(["mensaje-1"]);
  });
});
