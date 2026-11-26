import "server-only";

// Precios de Anthropic en USD por millón de tokens (MTok).
// Fuente: https://platform.claude.com/docs/en/about-claude/pricing
// Verificados el 2026-11-25.
// Nota: 1 USD por MTok equivale a 1 micro-USD por token, así que el costo en
// micro-USD es tokens × precio.

export type IdModelo = "claude-haiku-5-5" | "claude-sonnet-5-5" | "claude-opus-5-5";

export type PreciosPorMTok = {
  entrada: number;
  escrituraCache5m: number;
  escrituraCache1h: number;
  lecturaCache: number;
  salida: number;
};

type TarifaModelo = {
  normal: PreciosPorMTok;
  // Algunos modelos cobran más cuando el prompt pasa de cierto tamaño.
  largo?: { desdeTokens: number; precios: PreciosPorMTok };
};

export const precios: Record<IdModelo, TarifaModelo> = {
  "claude-haiku-5-5": {
    normal: {
      entrada: 0.1,
      escrituraCache5m: 0.125,
      escrituraCache1h: 0.2,
      lecturaCache: 0.01,
      salida: 0.5,
    },
    // Prompts de más de 100.000 tokens (cuentan también los de caché).
    largo: {
      desdeTokens: 100_000,
      precios: {
        entrada: 0.5,
        escrituraCache5m: 0.625,
        escrituraCache1h: 1,
        lecturaCache: 0.05,
        salida: 2.5,
      },
    },
  },
  "claude-sonnet-5-5": {
    normal: {
      entrada: 2,
      escrituraCache5m: 2.5,
      escrituraCache1h: 4,
      lecturaCache: 0.1,
      salida: 10,
    },
  },
  "claude-opus-5-5": {
    normal: {
      entrada: 4,
      escrituraCache5m: 5,
      escrituraCache1h: 8,
      lecturaCache: 0.2,
      salida: 20,
    },
  },
};

export type TokensLlamada = {
  entrada: number;
  salida: number;
  escrituraCache: number;
  lecturaCache: number;
};

function preciosAplicables(modelo: IdModelo, tokensPrompt: number): PreciosPorMTok {
  const tarifa = precios[modelo];
  if (tarifa.largo && tokensPrompt > tarifa.largo.desdeTokens) {
    return tarifa.largo.precios;
  }
  return tarifa.normal;
}

// Costo real de una llamada, en micro-USD enteros (RN-81), redondeado hacia
// arriba. La escritura de caché se cobra con la tarifa de 5 minutos, la única
// que usa la puerta.
export function estimarCostoMicroUsd(modelo: IdModelo, tokens: TokensLlamada): number {
  const tokensPrompt = tokens.entrada + tokens.escrituraCache + tokens.lecturaCache;
  const p = preciosAplicables(modelo, tokensPrompt);
  const costo =
    tokens.entrada * p.entrada +
    tokens.escrituraCache * p.escrituraCache5m +
    tokens.lecturaCache * p.lecturaCache +
    tokens.salida * p.salida;
  // Se quita el ruido de coma flotante antes de redondear hacia arriba.
  return Math.ceil(Number(costo.toFixed(6)));
}

// Costo máximo antes de llamar (RN-71). La entrada se estima con 1 token por
// cada 3 caracteres (conservador) y se cobra a precio de escritura de caché,
// la tarifa de entrada más cara. La salida se cobra completa a maxTokens.
export function estimarCostoMaximoMicroUsd(
  modelo: IdModelo,
  caracteresEntrada: number,
  maxTokens: number,
): number {
  const tokensEntrada = Math.ceil(caracteresEntrada / 3);
  return estimarCostoMicroUsd(modelo, {
    entrada: 0,
    escrituraCache: tokensEntrada,
    lecturaCache: 0,
    salida: maxTokens,
  });
}
