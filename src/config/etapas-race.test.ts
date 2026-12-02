import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { etapasRace } from "./etapas-race";

// Rebanada 7: cada etapa RACE tiene el mismo color en pantalla y en Excel.
const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");

function token(nombre: string): string | undefined {
  return new RegExp(`--${nombre}:\\s*(#[0-9a-f]{6});`, "i").exec(css)?.[1]?.toLowerCase();
}

describe("colores de las etapas RACE", () => {
  for (const [etapa, { color, fondo }] of Object.entries(etapasRace)) {
    const id = etapa.toLowerCase();
    it(`${etapa}: globals.css usa el mismo color que el Excel`, () => {
      expect(token(`etapa-${id}`)).toBe(color);
      expect(token(`etapa-${id}-fondo`)).toBe(fondo);
    });
  }
});
