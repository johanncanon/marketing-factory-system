import "server-only";
import type { AnthropicLanguageModelOptions } from "@ai-sdk/anthropic";
import {
  generateText,
  NoObjectGeneratedError,
  Output,
  streamText,
  type FinishReason,
  type LanguageModelUsage,
  type ModelMessage,
  type SystemModelMessage,
} from "ai";
import type { z } from "zod";
import { registrarLlamadaIa, sumarCostoProyecto, type EstadoLlamadaIa } from "@/src/bd/llamadas-ia";
import { obtenerEntorno } from "@/src/config/entorno";
import { puedeGastar } from "@/src/dominio/tope";
import { ErrorRechazoIa, ErrorRespuestaTruncada, ErrorTopeExcedido } from "./errores";
import { obtenerModelo } from "./modelos";
import { estimarCostoMaximoMicroUsd, estimarCostoMicroUsd, type TokensLlamada } from "./precios";
import { tareas, type Esfuerzo, type IdTarea } from "./tareas";

// Puerta única de IA (RT-10 a RT-13). Toda llamada a Claude pasa por aquí:
// 1. revisa el tope del proyecto (RN-71); 2. llama a la API con la
// configuración de la tarea (RN-70); 3. registra la fila en LlamadaIa pase lo
// que pase (RN-72); 4. convierte max_tokens y refusal en errores con tipo.

export type MensajeIa = { rol: "user" | "assistant"; texto: string };

export type SistemaIa = {
  // Lo estable va primero para aprovechar el caché (instrucciones, guion...).
  estable: string;
  // Lo que cambia en cada llamada va después del punto de caché.
  variable?: string;
};

export type ParametrosLlamada = {
  tarea: IdTarea;
  proyectoId: string;
  versionPrompt: string;
  sistema: SistemaIa;
  mensajes: MensajeIa[];
  // Marca la parte estable del sistema como prefijo cacheable (5 min).
  marcarCache?: boolean;
  // Reemplaza el esfuerzo de la tarea (lo usa el laboratorio para calibrar).
  esfuerzo?: Esfuerzo;
  senalAborto?: AbortSignal;
};

export type ParametrosEstructurado<T> = ParametrosLlamada & { esquema: z.ZodType<T> };

export type ConsumoIa = TokensLlamada & { costoMicroUsd: number; llamadaIaId: string };

export type ResultadoIa<T> = { valor: T; consumo: ConsumoIa };

export type FlujoIa<P, T> = {
  flujo: AsyncIterable<P>;
  resultado: Promise<ResultadoIa<T>>;
};

function esfuerzoDe(p: ParametrosLlamada): Esfuerzo {
  return p.esfuerzo ?? tareas[p.tarea].esfuerzo;
}

const sinTokens: TokensLlamada = { entrada: 0, salida: 0, escrituraCache: 0, lecturaCache: 0 };

// --- Preparación ------------------------------------------------------------

// En el AI SDK 7 el sistema va en `instructions` (no dentro de `messages`).
// La parte estable va primero y, si se pide, lleva el punto de caché.
function armarInstrucciones(p: ParametrosLlamada): SystemModelMessage[] {
  const instrucciones: SystemModelMessage[] = [
    {
      role: "system",
      content: p.sistema.estable,
      ...(p.marcarCache
        ? { providerOptions: { anthropic: { cacheControl: { type: "ephemeral" } } } }
        : {}),
    },
  ];
  if (p.sistema.variable) {
    instrucciones.push({ role: "system", content: p.sistema.variable });
  }
  return instrucciones;
}

function armarMensajes(p: ParametrosLlamada): ModelMessage[] {
  const ultimo = p.mensajes.at(-1);
  if (!ultimo || ultimo.rol !== "user") {
    // Sin prefill: la conversación siempre termina con un turno del usuario.
    throw new Error("La conversación debe terminar con un mensaje del usuario.");
  }
  return p.mensajes.map((m) => ({ role: m.rol, content: m.texto }));
}

function contarCaracteres(p: ParametrosLlamada): number {
  return (
    p.sistema.estable.length +
    (p.sistema.variable?.length ?? 0) +
    p.mensajes.reduce((total, m) => total + m.texto.length, 0)
  );
}

function opcionesComunes(p: ParametrosLlamada) {
  const config = tareas[p.tarea];
  const anthropic = {
    effort: esfuerzoDe(p),
    // Siempre la salida estructurada nativa (output_config.format); nunca la
    // herramienta JSON con tool_choice forzado.
    structuredOutputMode: "outputFormat",
  } satisfies AnthropicLanguageModelOptions;
  // Sin temperature, topP ni topK: los modelos 5.5 responden 400.
  return {
    model: obtenerModelo(config.modelo),
    instructions: armarInstrucciones(p),
    messages: armarMensajes(p),
    maxOutputTokens: config.maxTokens,
    providerOptions: { anthropic },
    abortSignal: p.senalAborto,
  };
}

// --- Registro ---------------------------------------------------------------

function leerTokens(uso: LanguageModelUsage | undefined): TokensLlamada {
  if (!uso) return sinTokens;
  return {
    // noCacheTokens y no inputTokens: inputTokens ya incluye las de caché.
    entrada: uso.inputTokenDetails.noCacheTokens ?? 0,
    salida: uso.outputTokens ?? 0,
    escrituraCache: uso.inputTokenDetails.cacheWriteTokens ?? 0,
    lecturaCache: uso.inputTokenDetails.cacheReadTokens ?? 0,
  };
}

async function registrar(
  p: ParametrosLlamada,
  inicio: number,
  estado: EstadoLlamadaIa,
  tokens: TokensLlamada,
  mensajeError: string | null,
): Promise<ConsumoIa> {
  const config = tareas[p.tarea];
  const costoMicroUsd = estimarCostoMicroUsd(config.modelo, tokens);
  const llamadaIaId = await registrarLlamadaIa({
    proyectoId: p.proyectoId,
    tarea: p.tarea,
    modelo: config.modelo,
    esfuerzo: esfuerzoDe(p),
    versionPrompt: p.versionPrompt,
    tokensEntrada: tokens.entrada,
    tokensSalida: tokens.salida,
    tokensEscrituraCache: tokens.escrituraCache,
    tokensLecturaCache: tokens.lecturaCache,
    costoMicroUsd,
    duracionMs: Date.now() - inicio,
    estado,
    mensajeError,
  });
  return { ...tokens, costoMicroUsd, llamadaIaId };
}

// RN-71: bloquea antes de llamar si el costo máximo pasaría el tope.
async function revisarTope(p: ParametrosLlamada, inicio: number): Promise<void> {
  const config = tareas[p.tarea];
  const estimado = estimarCostoMaximoMicroUsd(config.modelo, contarCaracteres(p), config.maxTokens);
  const gastado = await sumarCostoProyecto(p.proyectoId);
  const tope = Math.round(obtenerEntorno().TOPE_USD_POR_PROYECTO * 1_000_000);
  if (!puedeGastar(gastado, estimado, tope)) {
    const error = new ErrorTopeExcedido(gastado, estimado, tope);
    await registrar(p, inicio, "BLOQUEADA_TOPE", sinTokens, error.message);
    throw error;
  }
}

// Traduce el motivo de fin a estado y error. Devuelve null si terminó bien.
function revisarFin(
  p: ParametrosLlamada,
  motivo: FinishReason | undefined,
): { estado: EstadoLlamadaIa; error: Error } | null {
  if (motivo === "length") return { estado: "TRUNCADA", error: new ErrorRespuestaTruncada(p.tarea) };
  if (motivo === "content-filter") return { estado: "RECHAZO", error: new ErrorRechazoIa(p.tarea) };
  return null;
}

function esAborto(error: unknown, p: ParametrosLlamada): boolean {
  return (
    p.senalAborto?.aborted === true ||
    (error instanceof Error && (error.name === "AbortError" || error.name === "TimeoutError"))
  );
}

function mensajeDe(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}

// Registra una falla y devuelve el error que debe lanzarse. Si el error trae
// el consumo (por ejemplo, un JSON que no cumple el esquema), se cobra.
async function registrarFalla(
  p: ParametrosLlamada,
  inicio: number,
  error: unknown,
  uso?: LanguageModelUsage,
  motivo?: FinishReason,
): Promise<unknown> {
  if (NoObjectGeneratedError.isInstance(error)) {
    uso ??= error.usage;
    motivo ??= error.finishReason;
  }
  const tokens = leerTokens(uso);
  const fin = revisarFin(p, motivo);
  if (fin) {
    await registrar(p, inicio, fin.estado, tokens, fin.error.message);
    return fin.error;
  }
  const estado: EstadoLlamadaIa = esAborto(error, p) ? "ABORTADA" : "ERROR";
  await registrar(p, inicio, estado, tokens, mensajeDe(error));
  return error;
}

// --- Las tres funciones públicas ---------------------------------------------

export async function generarEstructurado<T>(
  p: ParametrosEstructurado<T>,
): Promise<ResultadoIa<T>> {
  const inicio = Date.now();
  await revisarTope(p, inicio);

  let resultado;
  try {
    resultado = await generateText({
      ...opcionesComunes(p),
      output: Output.object({ schema: p.esquema }),
    });
  } catch (error) {
    throw await registrarFalla(p, inicio, error);
  }

  const tokens = leerTokens(resultado.totalUsage);
  const fin = revisarFin(p, resultado.finishReason);
  if (fin) {
    await registrar(p, inicio, fin.estado, tokens, fin.error.message);
    throw fin.error;
  }
  const consumo = await registrar(p, inicio, "OK", tokens, null);
  return { valor: resultado.output as T, consumo };
}

// Espera el fin del streaming, revisa el motivo y registra la fila.
async function cerrarFlujo<T>(
  p: ParametrosLlamada,
  inicio: number,
  fuente: {
    finishReason: PromiseLike<FinishReason>;
    totalUsage: PromiseLike<LanguageModelUsage>;
  },
  leerValor: () => PromiseLike<T>,
): Promise<ResultadoIa<T>> {
  let uso: LanguageModelUsage | undefined;
  let motivo: FinishReason | undefined;
  try {
    [motivo, uso] = await Promise.all([fuente.finishReason, fuente.totalUsage]);
  } catch (error) {
    throw await registrarFalla(p, inicio, error);
  }

  const fin = revisarFin(p, motivo);
  if (fin) {
    await registrar(p, inicio, fin.estado, leerTokens(uso), fin.error.message);
    throw fin.error;
  }

  let valor: T;
  try {
    valor = await leerValor();
  } catch (error) {
    throw await registrarFalla(p, inicio, error, uso, motivo);
  }
  const consumo = await registrar(p, inicio, "OK", leerTokens(uso), null);
  return { valor, consumo };
}

// Consume el stream en el servidor hasta el final, aunque nadie lea el flujo
// (por ejemplo, si el navegador se cerró). Así el resultado siempre se guarda.
// Patrón de node_modules/ai/docs/04-ai-sdk-ui/03-chatbot-message-persistence.mdx.
// Se llama después de tomar el flujo, para que este reciba todas las partes.
// Los errores no se pierden: los recoge cerrarFlujo.
function sinContrapresion(resultado: { consumeStream: () => PromiseLike<void> }): void {
  void resultado.consumeStream();
}

export async function transmitirTexto(p: ParametrosLlamada): Promise<FlujoIa<string, string>> {
  const inicio = Date.now();
  await revisarTope(p, inicio);

  const resultado = streamText(opcionesComunes(p));
  const flujo = resultado.textStream;
  sinContrapresion(resultado);
  return { flujo, resultado: cerrarFlujo(p, inicio, resultado, () => resultado.text) };
}

export async function transmitirEstructurado<T>(
  p: ParametrosEstructurado<T>,
): Promise<FlujoIa<Partial<T>, T>> {
  const inicio = Date.now();
  await revisarTope(p, inicio);

  const resultado = streamText({
    ...opcionesComunes(p),
    output: Output.object({ schema: p.esquema }),
  });
  const flujo = resultado.partialOutputStream as AsyncIterable<Partial<T>>;
  sinContrapresion(resultado);
  return {
    flujo,
    resultado: cerrarFlujo(p, inicio, resultado, () => resultado.output as PromiseLike<T>),
  };
}
