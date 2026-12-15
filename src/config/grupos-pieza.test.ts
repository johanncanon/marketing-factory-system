import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { coloresGrupoPieza } from "./grupos-pieza";

// RN-61: cada grupo de campos de una pieza tiene el mismo color en pantalla y
// en el Excel.
const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");

function token(nombre: string): string | undefined {
  return new RegExp(`--${nombre}:\\s*(#[0-9a-f]{6});`, "i").exec(css)?.[1]?.toLowerCase();
}

describe("colores de los grupos de una pieza", () => {
  for (const [grupo, { fondo }] of Object.entries(coloresGrupoPieza)) {
    it(`RN-61: ${grupo}: globals.css usa el mismo color que el Excel`, () => {
      expect(token(`grupo-${grupo.toLowerCase()}-fondo`)).toBe(fondo);
    });
  }
});
