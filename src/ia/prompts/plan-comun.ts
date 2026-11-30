import "server-only";
import type { Ficha } from "../esquemas/plan-ficha";
import type { Personas } from "../esquemas/plan-personas";

// Piezas comunes de los prompts de la Fase 2 (rebanada 4).

export type Regeneracion = {
  // Contenido anterior de la capa, si existe y se pudo leer.
  anterior: unknown;
  // RN-44: instrucción opcional del consultor.
  instruccion: string | null;
};

export const reglasComunes = `Reglas comunes:
- Usa solo la información que te da el sistema. No inventes cifras, nombres, clientes ni resultados.
- Escribe en español neutro y en lenguaje llano, para el dueño de un pequeño negocio.
- Sé concreto: frases claras y sin relleno. Nunca sacrifiques lo específico por ser breve.`;

// RN-44: con instrucción, la IA corrige la versión anterior; sin ella,
// genera desde cero.
export function pedido(tarea: string, r: Regeneracion): string {
  if (r.instruccion === null || r.anterior === null) {
    return `${tarea}${r.instruccion ? `\n\nInstrucción del consultor: ${r.instruccion}` : ""}`;
  }
  return (
    `${tarea}\n\nVersión anterior (JSON):\n${JSON.stringify(r.anterior)}\n\n` +
    `El consultor pide este cambio: ${r.instruccion}\n` +
    "Aplica el cambio sobre la versión anterior y conserva lo demás, salvo que contradiga la información del sistema."
  );
}

// RN-42: así llega la ficha aprobada a las capas 2 a 4.
export function fichaComoTexto(f: Ficha): string {
  const seccion = (titulo: string, vinetas: string[]) =>
    `${titulo}:\n${vinetas.length ? vinetas.map((v) => `- ${v}`).join("\n") : "- (nada)"}`;
  return [
    seccion("Situación", f.secciones.situacion),
    seccion("Objetivos", f.secciones.objetivos),
    seccion("Estrategia", f.secciones.estrategia),
    seccion("Táctica", f.secciones.tactica),
    seccion("Acción", f.secciones.accion),
    seccion("Control", f.secciones.control),
    seccion("Supuestos", f.supuestos),
    seccion("Pendientes", f.pendientes),
    seccion("Pilares", f.pilares),
    seccion("Canales", f.canales),
    seccion("Formatos", f.formatos),
  ].join("\n\n");
}

// Así llegan las personas aprobadas a las capas 3 y 4.
export function personasComoTexto(p: Personas): string {
  return p.personas
    .map(
      (x) =>
        `- ${x.nombre}: ${x.descripcion}\n  Necesidades: ${x.necesidades.join("; ")}\n` +
        `  Dolores: ${x.dolores.join("; ")}\n  Objeciones: ${x.objeciones.join("; ")}\n` +
        `  Canales: ${x.canales.join(", ")}\n  Tono: ${x.tono}`,
    )
    .join("\n");
}

