import "server-only";
import { createAnthropic } from "@ai-sdk/anthropic";
import type { LanguageModel } from "ai";
import { obtenerEntorno } from "@/src/config/entorno";
import type { IdModelo } from "./precios";

// Único lugar que crea el proveedor de Anthropic. La llave sale de .env,
// validada en src/config/entorno.ts.
let proveedor: ReturnType<typeof createAnthropic> | undefined;

export function obtenerModelo(id: IdModelo): LanguageModel {
  proveedor ??= createAnthropic({ apiKey: obtenerEntorno().ANTHROPIC_API_KEY });
  return proveedor(id);
}
