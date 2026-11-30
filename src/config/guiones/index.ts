import type { FaseSostac } from "@/src/dominio/fases";
import type { GuionFase } from "@/src/dominio/tipos";
import { guionAccion } from "./accion";
import { guionControl } from "./control";
import { guionEstrategia } from "./estrategia";
import { guionObjetivos } from "./objetivos";
import { guionSituacion } from "./situacion";
import { guionTactica } from "./tactica";

// Un GuionFase por cada fase de SOSTAC (RN-10, RN-14).
export const guiones: Record<FaseSostac, GuionFase> = {
  SITUACION: guionSituacion,
  OBJETIVOS: guionObjetivos,
  ESTRATEGIA: guionEstrategia,
  TACTICA: guionTactica,
  ACCION: guionAccion,
  CONTROL: guionControl,
};

// Nombres visibles de las fases en la interfaz.
export const nombresFase: Record<FaseSostac, string> = {
  SITUACION: "Situación",
  OBJETIVOS: "Objetivos",
  ESTRATEGIA: "Estrategia",
  TACTICA: "Táctica",
  ACCION: "Acción",
  CONTROL: "Control",
};
