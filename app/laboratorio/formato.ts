// Presentación del costo (micro-USD enteros → texto en USD).
export function formatoUsd(microUsd: number): string {
  return `${(microUsd / 1_000_000).toFixed(6)} USD`;
}
