import "server-only";
import ExcelJS from "exceljs";
import type { HojaExcel } from "@/src/dominio/excel";
import type { EtapaEmbudo } from "@/src/ia/esquemas/plan-embudo";
import type { Ficha } from "@/src/ia/esquemas/plan-ficha";
import type { Persona } from "@/src/ia/esquemas/plan-personas";
import {
  hojaCalendario,
  hojaControl,
  hojaEmbudo,
  hojaFicha,
  hojaMuestra,
  hojaPersonas,
  hojaPiezas,
  type FilaExcel,
  type MuestraExcel,
  type PiezaExcel,
  type PropositoExcel,
} from "./hojas";

export type { FilaExcel, MuestraExcel, PiezaExcel, PropositoExcel };

// RN-60: lo aprobado, ya leído y calculado por el servicio. Las listas de
// los módulos que no van pueden llegar vacías.
export type DatosExcel = {
  ficha: Ficha;
  propositos: PropositoExcel[];
  personas: Persona[];
  etapas: EtapaEmbudo[];
  calendario: FilaExcel[];
  conFecha: boolean;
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
      case "EMBUDO":
        hojaEmbudo(libro, datos.etapas);
        break;
      case "CALENDARIO":
        hojaCalendario(libro, datos.calendario, datos.conFecha);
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
