import type { EtapaRace, Formula, Intencion } from "@/src/dominio/tipos";

// RN-67: la tabla de intención y fórmulas del calendario. Fuente: la Content
// Marketing Matrix de Smart Insights (la intención de cada pieza, del mismo
// autor que RACE) y fórmulas de copy conocidas. Es configuración: cambiar qué
// se permite en cada etapa es cambiar esta tabla, no el código. La IA elige
// entre lo permitido para la etapa de la fila y src/dominio/calendario.ts lo
// valida.

export type DefinicionIntencion = { nombre: string; lado: "emocional" | "racional"; definicion: string };

export const intenciones: Record<Intencion, DefinicionIntencion> = {
  ENTRETENER: { nombre: "Entretener", lado: "emocional", definicion: "atrapa y se comparte, sin vender" },
  EDUCAR: {
    nombre: "Educar",
    lado: "racional",
    definicion: "ayuda a entender o resolver algo; sirve aunque nunca compre",
  },
  INSPIRAR: { nombre: "Inspirar", lado: "emocional", definicion: "hace desear el resultado que ofrece el negocio" },
  CONVENCER: { nombre: "Convencer", lado: "racional", definicion: "da la prueba o la razón para elegir al negocio" },
};

export type DefinicionFormula = { nombre: string; pasos: string };

export const formulas: Record<Formula, DefinicionFormula> = {
  PAS: { nombre: "PAS", pasos: "problema → agitación → solución" },
  BAB: { nombre: "BAB", pasos: "antes → después → puente" },
  AIDA: { nombre: "AIDA", pasos: "atención → interés → deseo → acción" },
  FAB: { nombre: "FAB", pasos: "característica → ventaja → beneficio" },
};

// RN-62 y RN-67: la guía del calendario para el cliente, igual en la app y en
// la hoja "Guía del calendario" del Excel: qué es cada columna y una línea
// por intención y por fórmula.
export const explicacionGuia = {
  intencion: { titulo: "Intención", texto: "qué busca provocar la pieza en quien la ve" },
  formula: { titulo: "Fórmula", texto: "el orden en que la pieza presenta sus ideas" },
};

// La explicación en una línea, como encabezado de la hoja del Excel.
export const lineaExplicacion = (e: { titulo: string; texto: string }) => `${e.titulo}: ${e.texto}.`;

export type LineaGuia = { nombre: string; texto: string };

// Una intención explicada en una línea: "Emocional: atrapa y se comparte…".
export const textoIntencion = (k: Intencion) =>
  `${intenciones[k].lado === "emocional" ? "Emocional" : "Racional"}: ${intenciones[k].definicion}.`;

export const guiaIntenciones: LineaGuia[] = (Object.keys(intenciones) as Intencion[]).map((k) => ({
  nombre: intenciones[k].nombre,
  texto: textoIntencion(k),
}));

export const guiaFormulas: LineaGuia[] = Object.values(formulas).map((f) => ({ nombre: f.nombre, texto: `${f.pasos}.` }));

export type PermitidasPorEtapa ={ intenciones: readonly Intencion[]; formulas: readonly Formula[] };

export const intencionPorEtapa: Record<EtapaRace, PermitidasPorEtapa> = {
  ALCANCE: { intenciones: ["ENTRETENER", "EDUCAR"], formulas: ["PAS", "BAB"] },
  INTERACCION: { intenciones: ["EDUCAR"], formulas: ["PAS", "BAB"] },
  CONVERSION: { intenciones: ["INSPIRAR", "CONVENCER"], formulas: ["AIDA", "FAB"] },
  FIDELIZACION: { intenciones: ["INSPIRAR", "EDUCAR"], formulas: ["BAB"] },
};
