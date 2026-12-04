import "server-only";
import { etapasRace } from "@/src/config/etapas-race";
import type { EtapaRace } from "@/src/dominio/tipos";
import type { QueSeBusca } from "../esquemas/plan-embudo";
import type { Ficha } from "../esquemas/plan-ficha";
import type { VozTonoMarca } from "../esquemas/plan-pieza";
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

// RN-59: cómo se escriben las capas de planeación (ficha, buyer personas,
// embudo y esqueleto). No lo usan la muestra ni las piezas: su tono lo manda
// la voz y tono de marca.
export const reglasEstiloPlan = `Cómo se escribe:
- Directo: sujeto y verbo primero, en presente o en infinitivo, como se lo explicarías en persona al dueño.
- Nunca abras una frase con "Que…" ni encadenes deseos ("que…, que…, que…"): suena a guion.
- Directo no es seco: conserva la calidez y la empatía. Nombra lo que sienten y lo que les preocupa a los grupos, con sus palabras.
- No sacrifiques profundidad: conserva nombres, cifras, productos y matices. Si una idea es larga, pártela en dos frases cortas antes que recortarla.
Ejemplos de otro negocio (una cafetería):
- Bien: "Vecinos del barrio descubren que el café se tuesta cada martes y pasan a probarlo camino al trabajo."
- Mal, tono de guion: "Que los vecinos del barrio descubran el café y que pasen a probarlo."
- Mal, seco: "Objetivo: visitas. Público: vecinos."`;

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
    // RN-64: los dolores de los clientes, base de las buyer personas.
    seccion("Dolores de los clientes", f.dolores),
  ].join("\n\n");
}

// RN-45: "qué se busca" de una etapa, con su función fija de RACE, como texto
// para los prompts que reciben el embudo.
export function queSeBuscaComoTexto(etapa: EtapaRace, q: QueSeBusca): string {
  return (
    `${etapasRace[etapa].funcion}. ${q.titulo}.\n` +
    `    A quién: ${q.aQuien}\n    Al terminar piensan: ${q.piensan}\n` +
    `    Al terminar hacen: ${q.hacen}\n    Mensaje central: ${q.mensajeCentral}`
  );
}

// Así llegan las buyer personas aprobadas a las capas 3 en adelante (RN-57 y
// RN-58): cada una como grupo, con su decisión de compra completa. RN-64: cada
// dolor va entre «», tal como se copia.
export function personasComoTexto(p: Personas): string {
  return p.personas
    .map(
      (x) =>
        `- ${x.nombre}\n  Perfil: ${x.perfil}\n  Disparador: ${x.disparador}\n` +
        `  Necesidades: ${x.necesidades.join("; ")}\n` +
        `  Dolores: ${x.dolores.map((d) => `«${d}»`).join("; ")}\n` +
        `  Objeciones: ${x.objeciones.join("; ")}\n  Criterios de decisión: ${x.criteriosDecision.join("; ")}\n` +
        `  Canales: ${x.canales.join(", ")}\n  Tono: ${x.tono}`,
    )
    .join("\n");
}


// --- Redacción de piezas (rebanada 5) ------------------------------------------

// RN-54 y RN-55 (nota 8): dato original de la entrevista que recibe el
// redactor, con su cita.
export type DatoMarca = {
  clave: string;
  descripcion: string;
  estado: string;
  valor: unknown;
  cita: string;
};

export function datosMarcaComoTexto(datos: DatoMarca[]): string {
  if (datos.length === 0) return "- (no hay datos)";
  return datos
    .map((d) => {
      const valor =
        d.estado === "RESPONDIDO"
          ? typeof d.valor === "string"
            ? d.valor
            : JSON.stringify(d.valor)
          : `(${d.estado.toLowerCase()})`;
      return `- [${d.clave}] ${d.descripcion}: ${valor}\n  Cita del dueño: "${d.cita}"`;
    })
    .join("\n");
}

// Una fila del esqueleto como orden de trabajo, con su número visible.
export type FilaPedido = {
  numero: number;
  semana: number;
  etapa: string;
  pilar: string;
  persona: string;
  canal: string;
  formato: string;
  tema: string;
  objetivo: string;
  llamadoAccion: string;
};

export function filaComoTexto(f: FilaPedido): string {
  return (
    `Fila ${f.numero} · semana ${f.semana} · ${f.etapa} · pilar: ${f.pilar} · buyer persona: ${f.persona} · ` +
    `${f.canal} / ${f.formato}\n  Tema: ${f.tema}\n  Objetivo: ${f.objetivo}\n  Llamado a la acción: ${f.llamadoAccion}`
  );
}

// RN-51 y RN-55: reglas de redacción comunes a la muestra y a los lotes.
export const reglasRedaccion = `## Partes de cada pieza
- ideaCentral: lo que la pieza afirma o enseña, en una frase. Sale del tema de la fila.
- gancho: la primera línea. Nombra una situación, un dolor o una pregunta concreta de la buyer persona de la fila, tal como la vive quien lee. Nada de "¿Sabías que…?" ni frases que sirvan para cualquier negocio.
- cuerpo: desarrolla la idea central con detalles propios del negocio (productos, procesos, situaciones reales de sus clientes) y lleva al llamado a la acción.
- cta: el llamado a la acción de la fila, escrito tal como se publica.
- hashtags: pocos y relevantes, solo si el canal los usa.

## Tipo de formato
Ubica el formato de la fila en uno de estos tipos y llena sus campos:
- CARRUSEL (carrusel, slides): diapositivas en orden; la primera repite el gancho.
- VIDEO (reel, video, historia en video, TikTok): escenas en orden, con lo que se ve y lo que se dice, y la duración.
- IMAGEN (post con imagen, infografía, historia fija): el texto corto que va sobre la imagen.
- TEXTO (publicación solo de texto, mensaje): solo las partes comunes.
- CORREO (correo, newsletter): asunto y preencabezado.
- BLOG (artículo, blog): se entrega como brief. Título, palabras clave y subtítulos; el cuerpo dice qué debe contar cada parte del artículo.

## Tono (RN-55)
Parte del tono y del trato (tú o usted) de la marca, tal como los dio el dueño en la entrevista. Ajústalo al tono de la buyer persona de la fila, sin perder la voz de la marca. Respeta lo que el dueño dijo que hay que evitar.

## Lo que no puedes hacer
- Inventar cifras, precios, promociones, testimonios, clientes, premios ni resultados que no estén en la información del sistema.
- Prometer algo que el negocio no ofrece.`;

// RN-49 y RN-55: la voz y tono de marca como texto, para la llamada que
// escribe las piezas de la muestra (y, desde las rebanadas 10 y 11, para el
// redactor y el revisor).
export function vozTonoMarcaComoTexto(v: VozTonoMarca): string {
  const ejes = [
    ["formal (1) a casual (5)", v.ejesTono.formalCasual],
    ["serio (1) a divertido (5)", v.ejesTono.serioDivertido],
    ["respetuoso (1) a irreverente (5)", v.ejesTono.respetuosoIrreverente],
    ["sobrio (1) a entusiasta (5)", v.ejesTono.sobrioEntusiasta],
  ] as const;
  return [
    `Personalidad:\n${v.personalidad.map((p) => `- Es ${p.es}; no es ${p.noEs}.`).join("\n")}`,
    `Ejes de tono:\n${ejes.map(([nombre, e]) => `- ${nombre}: ${e.posicion}. ${e.explicacion}`).join("\n")}`,
    `Persona gramatical: ${v.personaGramatical.valor === "YO" ? "yo" : "nosotros"}`,
    `Ritmo: ${v.ritmo.texto}`,
    `Tecnicismos: ${v.tecnicismos.texto}`,
    `Metáforas: ${v.metaforas.texto}`,
    `Posturas:\n${v.posturas.map((p) => `- ${p.texto}`).join("\n")}`,
    `Qué es premium: ${v.premium.texto}`,
    `Ajuste por buyer persona:\n${v.ajustePorPersona.map((a) => `- ${a.persona}: ${a.ajuste}`).join("\n")}`,
    `Prohibido:\n${v.prohibido.map((f) => `- "${f}"`).join("\n")}`,
  ].join("\n\n");
}
