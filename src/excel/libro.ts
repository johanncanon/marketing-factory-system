import "server-only";
import ExcelJS from "exceljs";
import type { HojaExcel } from "@/src/dominio/excel";
import type { EtapaEmbudo } from "@/src/ia/esquemas/plan-embudo";
import type { Ficha } from "@/src/ia/esquemas/plan-ficha";
import type { Persona } from "@/src/ia/esquemas/plan-personas";
import type { VozTonoMarca } from "@/src/ia/esquemas/plan-pieza";
import {
  hojaCalendario,
  hojaControl,
  hojaEmbudo,
  hojaFicha,
  hojaGuiaCalendario,
  hojaMuestra,
  hojaPersonas,
  hojaPiezas,
  hojaVozTonoMarca,
  type EtapasCalendarioExcel,
  type FilaExcel,
  type MuestraExcel,
  type PiezaExcel,
  type PropositoExcel,
} from "./hojas";

export type { EtapasCalendarioExcel, FilaExcel, MuestraExcel, PiezaExcel, PropositoExcel };

// RN-60: lo aprobado, ya leído y calculado por el servicio. Las listas de
// los módulos que no van pueden llegar vacías.
export type DatosExcel = {
  ficha: Ficha;
  propositos: PropositoExcel[];
  personas: Persona[];
  // RN-62: la voz y tono de marca, si la muestra está aprobada.
  vozTonoMarca: VozTonoMarca | null;
  etapas: EtapaEmbudo[];
  calendario: FilaExcel[];
  // RN-62 y RN-66: qué etapas ya están en el calendario y cuáles faltan.
  etapasCalendario: EtapasCalendarioExcel;
  muestra: MuestraExcel[];
  piezas: PiezaExcel[];
};

// RN-60: arma el archivo con las hojas que pide el dominio, en ese orden.
export async function armarLibro(datos: DatosExcel, hojas: HojaExcel[]): Promise<Uint8Array> {
  const libro = new ExcelJS.Workbook();
  for (const hoja of hojas) {
    switch (hoja) {
      case "FICHA":
        hojaFicha(libro, datos.ficha, datos.propositos);
        break;
      case "PERSONAS":
        hojaPersonas(libro, datos.personas);
        break;
      case "VOZ_TONO_MARCA":
        if (datos.vozTonoMarca) hojaVozTonoMarca(libro, datos.vozTonoMarca);
        break;
      case "EMBUDO":
        hojaEmbudo(libro, datos.etapas);
        break;
      case "GUIA_CALENDARIO":
        hojaGuiaCalendario(libro);
        break;
      case "CALENDARIO":
        hojaCalendario(libro, datos.calendario, datos.etapasCalendario);
        break;
      case "PIEZAS":
        hojaPiezas(libro, datos.piezas);
        break;
      case "CONTROL":
        hojaControl(libro, datos.etapas);
        break;
      case "MUESTRA":
        hojaMuestra(libro, datos.muestra);
        break;
    }
  }
  return new Uint8Array(await libro.xlsx.writeBuffer());
}
