import { normalizarTexto } from "./entrevista";
import type { EstadoEntregable } from "./plan";
import { esquemaEtapaRace, type EtapaRace } from "./tipos";

// Reglas del embudo (rebanada 4, RN-45, RN-46 y RN-48) como funciones puras.
// Los tipos son mínimos: cualquier objeto con estos campos sirve.

export const ordenRace = esquemaEtapaRace.options;

export type EtapaEmbudoMinima = {
  etapa: EtapaRace;
  semanaInicio: number;
  semanaFin: number;
  peso: number;
  pilares: string[];
  indicador: { nombre: string; meta: string; herramienta: string; frecuenciaRevision: string };
};

type Rango = Pick<EtapaEmbudoMinima, "etapa" | "semanaInicio" | "semanaFin">;

// Compara nombres sin distinguir mayúsculas ni espacios de más.
export function normalizar(texto: string): string {
  return texto.trim().replace(/\s+/g, " ").toLocaleLowerCase("es");
}

export function estaEnLista(valor: string, lista: string[]): boolean {
  const buscado = normalizar(valor);
  return lista.some((v) => normalizar(v) === buscado);
}

// RN-45: si el negocio todavía no tiene clientes, las etapas van una tras
// otra; en cualquier otro caso, corren a la vez.
export function esSecuencial(tieneClientes: string): boolean {
  return tieneClientes === "AUN_NO";
}

// RN-46 y RN-47: las etapas activas en una semana.
export function etapasActivas<T extends Rango>(etapas: T[], semana: number): T[] {
  return etapas.filter((e) => e.semanaInicio <= semana && semana <= e.semanaFin);
}

// RN-45 y RN-48: devuelve los problemas del embudo; vacío si es válido.
export function validarEmbudo(
  etapas: EtapaEmbudoMinima[],
  p: { semanasPlan: number; tieneClientes: string; pilares: string[] },
): string[] {
  const problemas: string[] = [];
  const n = p.semanasPlan;

  // Siempre las 4 etapas de RACE, una vez cada una.
  if (etapas.length !== ordenRace.length) {
    problemas.push(`El embudo debe tener 4 etapas y tiene ${etapas.length}.`);
  }
  for (const etapa of ordenRace) {
    const veces = etapas.filter((e) => e.etapa === etapa).length;
    if (veces === 0) problemas.push(`Falta la etapa ${etapa}.`);
    if (veces > 1) problemas.push(`La etapa ${etapa} está repetida.`);
  }

  // Semanas dentro del plazo del plan.
  for (const e of etapas) {
    const enteras = Number.isInteger(e.semanaInicio) && Number.isInteger(e.semanaFin);
    if (!enteras || e.semanaInicio < 1 || e.semanaFin > n || e.semanaInicio > e.semanaFin) {
      problemas.push(
        `La etapa ${e.etapa} va de la semana ${e.semanaInicio} a la ${e.semanaFin}, fuera del plan de ${n} semanas.`,
      );
    }
  }

  // Pesos enteros que suman 100.
  if (etapas.some((e) => !Number.isInteger(e.peso) || e.peso < 0)) {
    problemas.push("Los pesos deben ser enteros, sin negativos.");
  }
  const suma = etapas.reduce((total, e) => total + e.peso, 0);
  if (suma !== 100) problemas.push(`Los pesos suman ${suma}, no 100.`);

  // Secuencial o paralelo.
  if (esSecuencial(p.tieneClientes)) {
    let esperadoInicio = 1;
    for (const etapa of ordenRace) {
      const e = etapas.find((x) => x.etapa === etapa);
      if (!e) break;
      if (e.semanaInicio !== esperadoInicio) {
        problemas.push(
          `Las etapas van una tras otra: ${etapa} debe empezar en la semana ${esperadoInicio}.`,
        );
      }
      esperadoInicio = e.semanaFin + 1;
    }
    const ultima = etapas.find((x) => x.etapa === ordenRace.at(-1));
    if (ultima && ultima.semanaFin !== n) {
      problemas.push(`La última etapa debe terminar en la semana ${n}.`);
    }
  } else {
    for (const e of etapas) {
      if (e.semanaInicio !== 1 || e.semanaFin !== n) {
        problemas.push(`Las etapas corren a la vez: ${e.etapa} debe ir de la semana 1 a la ${n}.`);
      }
    }
  }

  // Pilares de la ficha.
  for (const e of etapas) {
    if (e.pilares.length === 0) problemas.push(`La etapa ${e.etapa} no tiene pilares.`);
    for (const pilar of e.pilares) {
      if (!estaEnLista(pilar, p.pilares)) {
        problemas.push(`La etapa ${e.etapa} usa el pilar "${pilar}", que no está en la ficha.`);
      }
    }
  }

  // RN-48: un indicador completo por etapa.
  for (const e of etapas) {
    const i = e.indicador;
    if (![i.nombre, i.meta, i.herramienta, i.frecuenciaRevision].every((v) => v.trim())) {
      problemas.push(`El indicador de la etapa ${e.etapa} está incompleto.`);
    }
  }

  return problemas;
}

// --- Dolores de cada etapa (rebanada 9) ----------------------------------------

// RN-64 y RN-65: un dolor "copiado igual" se compara sin distinguir
// mayúsculas, espacios de más ni la puntuación final (la IA a veces quita el
// punto al copiarlo).
export function claveDolor(texto: string): string {
  return normalizar(texto).replace(/[\s.;:,…]+$/u, "");
}

export function mismoDolor(a: string, b: string): boolean {
  return claveDolor(a) === claveDolor(b);
}

const dolorEnLista = (dolor: string, lista: string[]) => lista.some((x) => mismoDolor(x, dolor));

// RN-64 (4): devuelve los problemas de los dolores del embudo; vacío si
// cumplen. Cada etapa ataca al menos un dolor, copiado igual de los dolores de
// alguna buyer persona (no una necesidad ni una objeción), y cada dolor de las
// buyer personas lo ataca al menos una etapa: si no, el calendario no podría
// cubrirlo.
export function problemasDoloresEmbudo(
  etapas: { etapa: EtapaRace; dolores: string[] }[],
  personas: { dolores: string[] }[],
): string[] {
  const problemas: string[] = [];
  const dolores = personas.flatMap((p) => p.dolores);
  for (const e of etapas) {
    if (e.dolores.length === 0) problemas.push(`La etapa ${e.etapa} no ataca ningún dolor.`);
    for (const dolor of e.dolores) {
      if (!dolorEnLista(dolor, dolores)) {
        problemas.push(`La etapa ${e.etapa} ataca «${dolor.trim()}», que no es un dolor de las buyer personas.`);
      }
    }
  }
  const atacados = etapas.flatMap((e) => e.dolores);
  for (const dolor of dolores) {
    if (!dolorEnLista(dolor, atacados)) problemas.push(`Ninguna etapa ataca el dolor «${dolor.trim()}».`);
  }
  return problemas;
}

// --- Redacción de "qué se busca" (rebanada 8) ---------------------------------

export const partesQueSeBusca = ["titulo", "aQuien", "piensan", "hacen", "mensajeCentral"] as const;
export type ParteQueSeBusca = (typeof partesQueSeBusca)[number];

export type AvisoQueSeBusca = { etapa: EtapaRace; campo: ParteQueSeBusca };

// RN-59: una parte que abre con "Que" o "Qué" (como palabra suelta, tras
// espacios o comillas) suena a guion. Se avisa; no se bloquea.
function empiezaConQue(texto: string): boolean {
  return /^qu[eé](?![\p{L}\p{N}])/u.test(normalizarTexto(texto).replace(/^[^\p{L}\p{N}]+/u, ""));
}

export function avisosQueSeBusca(
  etapas: { etapa: EtapaRace; queSeBusca: Record<ParteQueSeBusca, string> }[],
): AvisoQueSeBusca[] {
  return etapas.flatMap((e) =>
    partesQueSeBusca.filter((campo) => empiezaConQue(e.queSeBusca[campo])).map((campo) => ({ etapa: e.etapa, campo })),
  );
}

// RN-44: excepción a la regla de no editar. "Qué se busca" se edita a mano
// solo mientras el embudo está en borrador.
export function puedeEditarQueSeBusca(estado: EstadoEntregable | null): boolean {
  return estado === "BORRADOR";
}
