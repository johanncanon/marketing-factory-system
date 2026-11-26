// RN-73: ninguna prueba llama a la API real. El modelo, la base de datos y el
// entorno están simulados.
import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import type { FilaLlamadaIa } from "@/src/bd/llamadas-ia";

const simulado = vi.hoisted(() => ({
  modelo: undefined as unknown,
  filas: [] as FilaLlamadaIa[],
  gastado: 0,
  topeUsd: 5,
}));

vi.mock("./modelos", () => ({ obtenerModelo: () => simulado.modelo }));
vi.mock("@/src/bd/llamadas-ia", () => ({
  registrarLlamadaIa: async (fila: FilaLlamadaIa) => {
    simulado.filas.push(fila);
    return `llamada-${simulado.filas.length}`;
  },
  sumarCostoProyecto: async () => simulado.gastado,
}));
vi.mock("@/src/config/entorno", () => ({
  obtenerEntorno: () => ({ TOPE_USD_POR_PROYECTO: simulado.topeUsd }),
}));

const { generarEstructurado, transmitirEstructurado, transmitirTexto } = await import("./puerta");
const { ErrorRechazoIa, ErrorRespuestaTruncada, ErrorTopeExcedido } = await import("./errores");

// --- Ayudas -----------------------------------------------------------------

type Motivo = "stop" | "length" | "content-filter";

// Consumo simulado: 100 sin caché, 50 escritas, 200 leídas, 30 de salida.
const uso = {
  inputTokens: { total: 350, noCache: 100, cacheRead: 200, cacheWrite: 50 },
  outputTokens: { total: 30, text: 20, reasoning: 10 },
};
// Haiku (prueba.haiku): 100×0.1 + 50×0.125 + 200×0.01 + 30×0.5 = 33.25 → 34
const costoEsperado = 34;

function modeloGenera(texto: string, motivo: Motivo = "stop") {
  return new MockLanguageModelV4({
    doGenerate: async () => ({
      content: [{ type: "text", text: texto }],
      finishReason: { unified: motivo, raw: undefined },
      usage: uso,
      warnings: [],
    }),
  });
}

function modeloTransmite(partes: string[], motivo: Motivo = "stop") {
  return new MockLanguageModelV4({
    doStream: async () => ({
      stream: simulateReadableStream({
        chunks: [
          { type: "text-start" as const, id: "t1" },
          ...partes.map((delta) => ({ type: "text-delta" as const, id: "t1", delta })),
          { type: "text-end" as const, id: "t1" },
          {
            type: "finish" as const,
            finishReason: { unified: motivo, raw: undefined },
            usage: uso,
          },
        ],
      }),
    }),
  });
}

const esquema = z.object({ saludo: z.string() });

const base = {
  tarea: "prueba.haiku" as const,
  proyectoId: "proyecto-1",
  versionPrompt: "prueba@1",
  sistema: { estable: "Eres una prueba." },
  mensajes: [{ rol: "user" as const, texto: "Hola" }],
};

async function consumir<T>(flujo: AsyncIterable<T>): Promise<T[]> {
  const partes: T[] = [];
  for await (const parte of flujo) partes.push(parte);
  return partes;
}

beforeEach(() => {
  simulado.filas = [];
  simulado.gastado = 0;
  simulado.topeUsd = 5;
});

// --- generarEstructurado ----------------------------------------------------

describe("generarEstructurado", () => {
  it("RT-13: devuelve el objeto validado y registra los 4 tipos de tokens y el costo", async () => {
    simulado.modelo = modeloGenera('{"saludo":"hola"}');

    const r = await generarEstructurado({ ...base, esquema });

    expect(r.valor).toEqual({ saludo: "hola" });
    expect(r.consumo.costoMicroUsd).toBe(costoEsperado);
    expect(r.consumo.llamadaIaId).toBe("llamada-1");
    expect(simulado.filas).toHaveLength(1);
    expect(simulado.filas[0]).toMatchObject({
      proyectoId: "proyecto-1",
      tarea: "prueba.haiku",
      modelo: "claude-haiku-5-5",
      esfuerzo: "low",
      versionPrompt: "prueba@1",
      tokensEntrada: 100,
      tokensEscrituraCache: 50,
      tokensLecturaCache: 200,
      tokensSalida: 30,
      costoMicroUsd: costoEsperado,
      estado: "OK",
      mensajeError: null,
    });
  });

  it("RT-10: envía esfuerzo, máximo de tokens y salida nativa; nunca temperature, topP ni topK", async () => {
    const modelo = modeloGenera('{"saludo":"hola"}');
    simulado.modelo = modelo;

    await generarEstructurado({ ...base, esquema });

    const llamada = modelo.doGenerateCalls[0];
    expect(llamada.maxOutputTokens).toBe(1000);
    expect(llamada.providerOptions?.anthropic).toMatchObject({
      effort: "low",
      structuredOutputMode: "outputFormat",
    });
    expect(llamada.responseFormat).toMatchObject({ type: "json" });
    expect(llamada.temperature).toBeUndefined();
    expect(llamada.topP).toBeUndefined();
    expect(llamada.topK).toBeUndefined();
    // Nunca forzado ("required" o una herramienta): solo "auto" o nada.
    expect([undefined, "auto"]).toContain(llamada.toolChoice?.type);
  });

  it("RT-10: marca el prefijo estable para el caché solo cuando se pide", async () => {
    const modelo = modeloGenera('{"saludo":"hola"}');
    simulado.modelo = modelo;

    await generarEstructurado({
      ...base,
      esquema,
      sistema: { estable: "Fijo", variable: "Cambia" },
      marcarCache: true,
    });
    await generarEstructurado({ ...base, esquema });

    const [conCache, sinCache] = modelo.doGenerateCalls;
    expect(conCache.prompt[0]).toMatchObject({
      role: "system",
      content: "Fijo",
      providerOptions: { anthropic: { cacheControl: { type: "ephemeral" } } },
    });
    expect(conCache.prompt[1]).toMatchObject({ role: "system", content: "Cambia" });
    expect(conCache.prompt[1].providerOptions).toBeUndefined();
    expect(sinCache.prompt[0].providerOptions).toBeUndefined();
  });

  it("RN-71: con el tope alcanzado no llama al modelo y registra BLOQUEADA_TOPE con costo 0", async () => {
    const modelo = modeloGenera('{"saludo":"hola"}');
    simulado.modelo = modelo;
    simulado.topeUsd = 0.000001;

    await expect(generarEstructurado({ ...base, esquema })).rejects.toBeInstanceOf(
      ErrorTopeExcedido,
    );
    expect(modelo.doGenerateCalls).toHaveLength(0);
    expect(simulado.filas).toHaveLength(1);
    expect(simulado.filas[0]).toMatchObject({
      estado: "BLOQUEADA_TOPE",
      costoMicroUsd: 0,
      tokensEntrada: 0,
      tokensSalida: 0,
    });
  });

  it("RN-71: suma lo ya gastado por el proyecto al revisar el tope", async () => {
    simulado.modelo = modeloGenera('{"saludo":"hola"}');
    simulado.gastado = 5_000_000;

    await expect(generarEstructurado({ ...base, esquema })).rejects.toBeInstanceOf(
      ErrorTopeExcedido,
    );
  });

  it("RT-13: una respuesta truncada lanza ErrorRespuestaTruncada y queda TRUNCADA, cobrada", async () => {
    simulado.modelo = modeloGenera('{"saludo":"ho', "length");

    await expect(generarEstructurado({ ...base, esquema })).rejects.toBeInstanceOf(
      ErrorRespuestaTruncada,
    );
    expect(simulado.filas[0]).toMatchObject({ estado: "TRUNCADA", costoMicroUsd: costoEsperado });
  });

  it("RT-13: un rechazo lanza ErrorRechazoIa y queda RECHAZO", async () => {
    simulado.modelo = modeloGenera("", "content-filter");

    await expect(generarEstructurado({ ...base, esquema })).rejects.toBeInstanceOf(ErrorRechazoIa);
    expect(simulado.filas[0]).toMatchObject({ estado: "RECHAZO", costoMicroUsd: costoEsperado });
  });

  it("RT-13: una salida que no cumple el esquema queda ERROR, cobrada", async () => {
    simulado.modelo = modeloGenera('{"otro":1}');

    await expect(generarEstructurado({ ...base, esquema })).rejects.toThrow();
    expect(simulado.filas[0]).toMatchObject({ estado: "ERROR", costoMicroUsd: costoEsperado });
    expect(simulado.filas[0].mensajeError).toBeTruthy();
  });

  it("RT-11: si el proveedor falla, registra ERROR con el mensaje", async () => {
    simulado.modelo = new MockLanguageModelV4({
      doGenerate: async () => {
        throw new Error("sin conexión");
      },
    });

    await expect(
      generarEstructurado({ ...base, esquema }),
    ).rejects.toThrow(/sin conexión/);
    expect(simulado.filas[0]).toMatchObject({ estado: "ERROR", costoMicroUsd: 0 });
    expect(simulado.filas[0].mensajeError).toMatch(/sin conexión/);
  });

  it("RT-10: rechaza una conversación que termina en un turno del asistente (sin prefill)", async () => {
    simulado.modelo = modeloGenera('{"saludo":"hola"}');

    await expect(
      generarEstructurado({
        ...base,
        esquema,
        mensajes: [
          { rol: "user", texto: "Hola" },
          { rol: "assistant", texto: "{" },
        ],
      }),
    ).rejects.toThrow(/usuario/);
  });
});

// --- transmitirTexto ----------------------------------------------------------

describe("transmitirTexto", () => {
  it("RT-11: transmite el texto y registra OK al terminar", async () => {
    const modelo = modeloTransmite(["Ho", "la"]);
    simulado.modelo = modelo;

    const { flujo, resultado } = await transmitirTexto(base);

    expect(await consumir(flujo)).toEqual(["Ho", "la"]);
    const r = await resultado;
    expect(r.valor).toBe("Hola");
    expect(r.consumo.costoMicroUsd).toBe(costoEsperado);
    expect(simulado.filas[0]).toMatchObject({ estado: "OK", tokensSalida: 30 });
    expect(modelo.doStreamCalls[0].providerOptions?.anthropic).toMatchObject({ effort: "low" });
    expect(modelo.doStreamCalls[0].temperature).toBeUndefined();
  });

  it("RN-71: con el tope alcanzado se bloquea antes de empezar a transmitir", async () => {
    const modelo = modeloTransmite(["Hola"]);
    simulado.modelo = modelo;
    simulado.topeUsd = 0.000001;

    await expect(transmitirTexto(base)).rejects.toBeInstanceOf(ErrorTopeExcedido);
    expect(modelo.doStreamCalls).toHaveLength(0);
    expect(simulado.filas[0]).toMatchObject({ estado: "BLOQUEADA_TOPE", costoMicroUsd: 0 });
  });

  it("RT-13: un texto cortado por max_tokens queda TRUNCADA", async () => {
    simulado.modelo = modeloTransmite(["Ho"], "length");

    const { flujo, resultado } = await transmitirTexto(base);
    await consumir(flujo);

    await expect(resultado).rejects.toBeInstanceOf(ErrorRespuestaTruncada);
    expect(simulado.filas[0]).toMatchObject({ estado: "TRUNCADA", costoMicroUsd: costoEsperado });
  });

  it("RT-13: un rechazo en streaming queda RECHAZO", async () => {
    simulado.modelo = modeloTransmite([], "content-filter");

    const { flujo, resultado } = await transmitirTexto(base);
    await consumir(flujo);

    await expect(resultado).rejects.toBeInstanceOf(ErrorRechazoIa);
    expect(simulado.filas[0]).toMatchObject({ estado: "RECHAZO" });
  });
});

// --- transmitirEstructurado ---------------------------------------------------

describe("transmitirEstructurado", () => {
  it("RT-13: transmite objetos parciales y devuelve el objeto final validado", async () => {
    simulado.modelo = modeloTransmite(['{"sal', 'udo":"ho', 'la"}']);

    const { flujo, resultado } = await transmitirEstructurado({ ...base, esquema });

    const parciales = await consumir(flujo);
    expect(parciales.length).toBeGreaterThan(0);
    expect(parciales.at(-1)).toEqual({ saludo: "hola" });
    const r = await resultado;
    expect(r.valor).toEqual({ saludo: "hola" });
    expect(simulado.filas[0]).toMatchObject({ estado: "OK", costoMicroUsd: costoEsperado });
  });

  it("RT-13: un objeto cortado por max_tokens queda TRUNCADA y no se devuelve", async () => {
    simulado.modelo = modeloTransmite(['{"saludo":"ho'], "length");

    const { flujo, resultado } = await transmitirEstructurado({ ...base, esquema });
    await consumir(flujo);

    await expect(resultado).rejects.toBeInstanceOf(ErrorRespuestaTruncada);
    expect(simulado.filas[0]).toMatchObject({ estado: "TRUNCADA" });
  });

  it("RT-13: un objeto que no cumple el esquema queda ERROR, cobrado", async () => {
    simulado.modelo = modeloTransmite(['{"otro":1}']);

    const { flujo, resultado } = await transmitirEstructurado({ ...base, esquema });
    await consumir(flujo);

    await expect(resultado).rejects.toThrow();
    expect(simulado.filas[0]).toMatchObject({ estado: "ERROR", costoMicroUsd: costoEsperado });
  });
});

// --- Rebanada 0c: esfuerzo configurable y guardado sin lector -----------------

describe("puerta (0c)", () => {
  it("RT-16: el esfuerzo de la llamada reemplaza al de la tarea y se registra", async () => {
    const modelo = modeloGenera('{"saludo":"hola"}');
    simulado.modelo = modelo;

    await generarEstructurado({ ...base, esquema, esfuerzo: "high" });

    expect(modelo.doGenerateCalls[0].providerOptions?.anthropic).toMatchObject({
      effort: "high",
    });
    expect(simulado.filas[0]).toMatchObject({ esfuerzo: "high" });
  });

  it("RT-15: el resultado estructurado se guarda aunque nadie lea el flujo", async () => {
    simulado.modelo = modeloTransmite(['{"saludo":', '"hola"}']);

    const { resultado } = await transmitirEstructurado({ ...base, esquema });

    const r = await resultado;
    expect(r.valor).toEqual({ saludo: "hola" });
    expect(simulado.filas[0]).toMatchObject({ estado: "OK" });
  });

  it("RT-15: el texto se guarda aunque nadie lea el flujo", async () => {
    simulado.modelo = modeloTransmite(["Ho", "la"]);

    const { resultado } = await transmitirTexto(base);

    expect((await resultado).valor).toBe("Hola");
    expect(simulado.filas[0]).toMatchObject({ estado: "OK" });
  });
});
