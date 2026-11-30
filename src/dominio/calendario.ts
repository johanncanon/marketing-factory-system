import { estaEnLista, etapasActivas } from "./embudo";
import type { EtapaRace } from "./tipos";

// Reglas del esqueleto del calendario (rebanada 4, RN-47) como funciones
// puras. Los tipos son mínimos: cualquier objeto con estos campos sirve.

export type FilaCalendarioMinima = {
  semana: number;
  etapa: EtapaRace;
  pilar: string;
  persona: string;
  canal: string;
  formato: string;
};

// RN-47: devuelve los problemas del esqueleto; vacío si es válido.
export function validarEsqueleto(
  filas: FilaCalendarioMinima[],
  p: {
    semanasPlan: number;
    publicacionesPorSemana: number;
    embudo: { etapa: EtapaRace; semanaInicio: number; semanaFin: number }[];
    pilares: string[];
    canales: string[];
    formatos: string[];
    personas: string[];
  },
): string[] {
  const problemas: string[] = [];

  for (const f of filas) {
    if (!Number.isInteger(f.semana) || f.semana < 1 || f.semana > p.semanasPlan) {
      problemas.push(`Hay una pieza en la semana ${f.semana}, fuera del plan de ${p.semanasPlan} semanas.`);
      continue;
    }
    if (!etapasActivas(p.embudo, f.semana).some((e) => e.etapa === f.etapa)) {
      problemas.push(`Semana ${f.semana}: la etapa ${f.etapa} no está activa esa semana.`);
    }
    if (!estaEnLista(f.pilar, p.pilares)) problemas.push(`Semana ${f.semana}: el pilar "${f.pilar}" no está en la ficha.`);
    if (!estaEnLista(f.canal, p.canales)) problemas.push(`Semana ${f.semana}: el canal "${f.canal}" no está en la ficha.`);
    if (!estaEnLista(f.formato, p.formatos)) problemas.push(`Semana ${f.semana}: el formato "${f.formato}" no está en la ficha.`);
    if (!estaEnLista(f.persona, p.personas)) problemas.push(`Semana ${f.semana}: la persona "${f.persona}" no está aprobada.`);
  }

  // Cada semana tiene tantas filas como la frecuencia.
  for (let semana = 1; semana <= p.semanasPlan; semana++) {
    const piezas = filas.filter((f) => f.semana === semana).length;
    if (piezas !== p.publicacionesPorSemana) {
      problemas.push(`La semana ${semana} tiene ${piezas} piezas y debe tener ${p.publicacionesPorSemana}.`);
    }
  }

  return problemas;
}
