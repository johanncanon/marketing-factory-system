import { claveDolor, estaEnLista, etapasActivas, mismoDolor, normalizar, ordenRace } from "./embudo";
import { fechaDeSemana } from "./excel";
import { contarPalabras } from "./extension";
import type { EtapaRace } from "./tipos";

// Reglas del calendario (rebanada 4, RN-47; rebanada 9c, RN-65 y RN-66;
// rebanada A, RN-47, RN-65 y RN-67) como funciones puras. Los tipos son
// mínimos: cualquier objeto con estos campos sirve. El código reparte (la
// grilla de ranuras) y pone el N° y el día; la IA crea las filas de un tramo.

export type FilaCalendarioMinima = {
  semana: number;
  etapa: EtapaRace;
  pilar: string;
  persona: string;
  canal: string;
  formato: string;
  tipo: string;
  intencion: string;
  formula: string;
};

// RN-67: las intenciones y las fórmulas que permite una etapa (las da
// src/config/intencion.ts).
export type PermitidasEtapa = { intenciones: readonly string[]; formulas: readonly string[] };

// --- Grilla de ranuras (RN-66) --------------------------------------------------

// Una ranura es una pieza del plan: su índice fijo, su semana y su etapa.
export type Ranura = { indice: number; semana: number; etapa: EtapaRace };

// RN-66: una ranura por pieza del plan (semanas × piezas por semana). El
// índice es fijo: (semana − 1) × piezas por semana + posición. Sin clientes,
// la ranura es de la única etapa activa esa semana. Con clientes, cada ranura
// va a la etapa activa con más déficit acumulado según su peso, para que en
// todo el plan cada etapa reciba su peso; en los empates gana el orden de RACE.
export function ranurasCalendario(p: {
  semanasPlan: number;
  piezasPorSemana: number;
  embudo: { etapa: EtapaRace; semanaInicio: number; semanaFin: number; peso: number }[];
}): Ranura[] {
  const asignadas = new Map<EtapaRace, number>();
  const ranuras: Ranura[] = [];
  for (let semana = 1; semana <= p.semanasPlan; semana++) {
    const activas = ordenRace.flatMap((etapa) => etapasActivas(p.embudo, semana).filter((e) => e.etapa === etapa));
    for (let posicion = 0; posicion < p.piezasPorSemana; posicion++) {
      const n = ranuras.length + 1;
      if (activas.length === 0) continue;
      // Déficit en enteros: peso × n − 100 × asignadas.
      const deficit = (e: (typeof activas)[number]) => e.peso * n - 100 * (asignadas.get(e.etapa) ?? 0);
      const elegida = activas.reduce((mejor, e) => (deficit(e) > deficit(mejor) ? e : mejor));
      asignadas.set(elegida.etapa, (asignadas.get(elegida.etapa) ?? 0) + 1);
      ranuras.push({ indice: (semana - 1) * p.piezasPorSemana + posicion, semana, etapa: elegida.etapa });
    }
  }
  return ranuras;
}

// RN-66: las ranuras de un tramo. En esta rebanada, un tramo es la etapa completa.
export function ranurasDeTramo(ranuras: Ranura[], etapa: EtapaRace): Ranura[] {
  return ranuras.filter((r) => r.etapa === etapa);
}

// Cuántas ranuras tiene cada semana del tramo, en orden.
export function piezasPorSemanaDeTramo(ranuras: Ranura[]): { semana: number; piezas: number }[] {
  const semanas: { semana: number; piezas: number }[] = [];
  for (const r of ranuras) {
    const ultima = semanas.at(-1);
    if (ultima && ultima.semana === r.semana) ultima.piezas++;
    else semanas.push({ semana: r.semana, piezas: 1 });
  }
  return semanas;
}

// RN-47, RN-66 y RN-67: devuelve los problemas de las filas de un tramo; vacío
// si es válido. Cada fila es de la etapa del tramo, cae en una de sus semanas,
// usa las listas de la ficha y las buyer personas aprobadas, tiene uno de los
// 7 tipos y una intención y una fórmula permitidas para la etapa; cada semana
// tiene tantas filas como ranuras del tramo. Estas reglas bloquean.
export function validarTramo(
  filas: FilaCalendarioMinima[],
  p: {
    etapa: EtapaRace;
    ranuras: Ranura[];
    pilares: string[];
    canales: string[];
    formatos: string[];
    personas: string[];
    tipos: readonly string[];
    permitidas: PermitidasEtapa;
  },
): string[] {
  const problemas: string[] = [];
  const semanas = piezasPorSemanaDeTramo(p.ranuras);
  const delTramo = new Set(semanas.map((s) => s.semana));

  for (const f of filas) {
    if (!delTramo.has(f.semana)) {
      problemas.push(`Hay una pieza en la semana ${f.semana}, que no es de este tramo.`);
      continue;
    }
    if (f.etapa !== p.etapa) problemas.push(`Semana ${f.semana}: la pieza es de ${f.etapa} y el tramo es de ${p.etapa}.`);
    if (!estaEnLista(f.pilar, p.pilares)) problemas.push(`Semana ${f.semana}: el pilar "${f.pilar}" no está en la ficha.`);
    if (!estaEnLista(f.canal, p.canales)) problemas.push(`Semana ${f.semana}: el canal "${f.canal}" no está en la ficha.`);
    if (!estaEnLista(f.formato, p.formatos)) problemas.push(`Semana ${f.semana}: el formato "${f.formato}" no está en la ficha.`);
    if (!estaEnLista(f.persona, p.personas)) problemas.push(`Semana ${f.semana}: la persona "${f.persona}" no está aprobada.`);
    if (!p.tipos.includes(f.tipo)) problemas.push(`Semana ${f.semana}: el tipo "${f.tipo}" no es uno de los 7 tipos.`);
    if (!p.permitidas.intenciones.includes(f.intencion)) {
      problemas.push(`Semana ${f.semana}: la intención ${f.intencion} no está permitida en ${p.etapa}.`);
    }
    if (!p.permitidas.formulas.includes(f.formula)) {
      problemas.push(`Semana ${f.semana}: la fórmula ${f.formula} no está permitida en ${p.etapa}.`);
    }
  }

  for (const s of semanas) {
    const piezas = filas.filter((f) => f.semana === s.semana).length;
    if (piezas !== s.piezas) problemas.push(`La semana ${s.semana} tiene ${piezas} piezas y debe tener ${s.piezas}.`);
  }
  return problemas;
}

// RN-66: pone a cada fila el índice fijo de su ranura: dentro de cada semana,
// en el orden en que llegan. Se usa con filas ya validadas con validarTramo.
export function asignarIndices<T extends { semana: number }>(filas: T[], ranuras: Ranura[]): (T & { indice: number })[] {
  const usadas = new Map<number, number>();
  return filas.map((f) => {
    const dela = ranuras.filter((r) => r.semana === f.semana);
    const posicion = usadas.get(f.semana) ?? 0;
    usadas.set(f.semana, posicion + 1);
    const ranura = dela[posicion];
    if (!ranura) throw new Error(`La semana ${f.semana} no tiene ranura libre.`);
    return { ...f, indice: ranura.indice };
  });
}

// --- Cobertura de dolores (RN-65) ----------------------------------------------

// RN-65: el tope de filas por dolor es el 15 % de las filas, hacia arriba. Si
// los dolores disponibles son tan pocos que no alcanza, sube a la cuota pareja.
export const PROPORCION_MAXIMA_DOLOR = 0.15;

export function topeDolor(totalFilas: number, dolores: number): number {
  const proporcion = Math.ceil(totalFilas * PROPORCION_MAXIMA_DOLOR);
  const pareja = dolores > 0 ? Math.ceil(totalFilas / dolores) : totalFilas;
  return Math.max(proporcion, pareja);
}

// RN-65: cuántos dolores distintos tienen las buyer personas: los que pueden
// ir en la columna dolor. Los dolores se comparan con mismoDolor (embudo.ts).
export function doloresDisponibles(personas: { dolores: string[] }[]): number {
  return new Set(personas.flatMap((p) => p.dolores.map(claveDolor))).size;
}

// Dónde está una fila, para los avisos: su N° y su semana.
const dondeFila = (f: { indice: number; semana: number }) => `N° ${numeroDeFila(f.indice)} (semana ${f.semana})`;

type FilaConDolor = { indice: number; semana: number; persona: string; dolor: string; escena: string };

// RN-65: devuelve los avisos de los dolores de un tramo; vacío si cumple. No
// bloquean: el tramo se guarda igual y el consultor decide (como RN-59). El
// dolor de cada fila es uno de los dolores de su buyer persona (no una
// necesidad ni una objeción) y la fila trae su escena. Los dolores que ataca
// la etapa del tramo (`doloresACubrir`) aparecen en alguna fila, y ninguno
// pasa del tope.
export function avisosDoloresCalendario(
  filas: FilaConDolor[],
  personas: { nombre: string; dolores: string[] }[],
  doloresACubrir: string[],
): string[] {
  const avisos: string[] = [];
  for (const f of filas) {
    const donde = dondeFila(f);
    const dolor = f.dolor.trim();
    const persona = personas.find((x) => normalizar(x.nombre) === normalizar(f.persona));
    // Una buyer persona que no existe ya la reporta validarTramo.
    if (persona && !persona.dolores.some((x) => mismoDolor(x, dolor))) {
      avisos.push(`${donde}: el dolor «${dolor}» no es de la buyer persona «${persona.nombre.trim()}».`);
    }
    if (f.escena.trim() === "") avisos.push(`${donde}: falta la escena.`);
  }

  const usados = filas.map((f) => f.dolor);
  for (const dolor of new Set(doloresACubrir.map((d) => d.trim()))) {
    if (!usados.some((x) => mismoDolor(x, dolor))) avisos.push(`Ninguna fila usa el dolor «${dolor}».`);
  }

  const tope = topeDolor(filas.length, doloresDisponibles(personas));
  const conteo = new Map<string, { texto: string; veces: number }>();
  for (const f of filas) {
    const clave = claveDolor(f.dolor);
    const actual = conteo.get(clave) ?? { texto: f.dolor.trim(), veces: 0 };
    conteo.set(clave, { ...actual, veces: actual.veces + 1 });
  }
  for (const { texto, veces } of conteo.values()) {
    if (veces > tope) avisos.push(`El dolor «${texto}» aparece en ${veces} filas; el máximo es ${tope}.`);
  }
  return avisos;
}

// --- Largos de la fila (RN-65) -------------------------------------------------

// RN-47 y RN-65: largo máximo, en palabras, de los campos cortos de la fila.
// Van en la descripción del esquema y en el prompt; si una fila se pasa, se
// avisa sin bloquear.
export const LARGOS_FILA = { tema: 12, llamadoAccion: 5, escena: 20 } as const;

const nombresLargo: Record<keyof typeof LARGOS_FILA, string> = {
  tema: "el tema",
  llamadoAccion: "el CTA",
  escena: "la escena",
};

type FilaConLargos = { indice: number; semana: number; tema: string; llamadoAccion: string; escena: string };

// RN-65: devuelve los avisos de los campos de un tramo que pasan de su largo;
// vacío si cumple. No bloquean.
export function avisosLargosCalendario(filas: FilaConLargos[]): string[] {
  return filas.flatMap((f) =>
    (Object.keys(LARGOS_FILA) as (keyof typeof LARGOS_FILA)[]).flatMap((campo) => {
      const palabras = contarPalabras(f[campo]);
      const maximo = LARGOS_FILA[campo];
      return palabras > maximo
        ? [`${dondeFila(f)}: ${nombresLargo[campo]} tiene ${palabras} palabras; el máximo es ${maximo}.`]
        : [];
    }),
  );
}

// --- Número y día de cada fila (RN-47) -----------------------------------------

// RN-47: el N° de una fila es el índice de su ranura más 1. Es el mismo número
// en la app, en el Excel y en las piezas.
export function numeroDeFila(indice: number): number {
  return indice + 1;
}

export const diasSemana = ["LUN", "MAR", "MIE", "JUE", "VIE", "SAB"] as const;
export type DiaSemana = (typeof diasSemana)[number];

// RN-47: el día de una ranura sale de su posición en la semana (contando todas
// las etapas) y de cuántas piezas lleva la semana, según la tabla de días de
// src/config/calendario.ts (fila n: los días de una semana con n piezas). Con
// más piezas que filas tiene la tabla, se usa la última y los días se reparten
// en orden, repitiéndose.
export function diaDeRanura(
  indice: number,
  piezasPorSemana: number,
  tabla: readonly (readonly DiaSemana[])[],
): DiaSemana {
  const posicion = indice % piezasPorSemana;
  const dias = tabla[Math.min(piezasPorSemana, tabla.length) - 1];
  return dias[Math.floor((posicion * dias.length) / piezasPorSemana)];
}

const abreviaturasDia: Record<DiaSemana, string> = {
  LUN: "Lun",
  MAR: "Mar",
  MIE: "Mié",
  JUE: "Jue",
  VIE: "Vie",
  SAB: "Sáb",
};

// Día de la semana de cada DiaSemana, como lo da getUTCDay (domingo = 0).
const numeroDia: Record<DiaSemana, number> = { LUN: 1, MAR: 2, MIE: 3, JUE: 4, VIE: 5, SAB: 6 };

const abreviaturasMes = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

// RN-47 y RN-62: el día de una fila como texto. Sin fecha de inicio, con su
// semana ("S3 · Mar"). Con fecha (AAAA-MM-DD), la fecha real de ese día dentro
// de los 7 días de su semana ("Mar 14-ene"). Una fecha que no es válida se
// trata como sin fecha.
export function textoDia(p: { semana: number; dia: DiaSemana; inicio: string | null }): string {
  const abreviatura = abreviaturasDia[p.dia];
  const inicioSemana = p.inicio ? fechaDeSemana(p.inicio, p.semana) : null;
  if (!inicioSemana) return `S${p.semana} · ${abreviatura}`;
  const fecha = new Date(`${inicioSemana}T00:00:00Z`);
  const desfase = (numeroDia[p.dia] - fecha.getUTCDay() + 7) % 7;
  fecha.setUTCDate(fecha.getUTCDate() + desfase);
  return `${abreviatura} ${fecha.getUTCDate()}-${abreviaturasMes[fecha.getUTCMonth()]}`;
}
