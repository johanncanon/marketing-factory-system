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
  // RN-47 y RN-65: el dolor que ataca la pieza y la escena en que se vive.
  dolor: string;
  escena: string;
  canal: string;
  formato: string;
  tema: string;
  objetivo: string;
  llamadoAccion: string;
};

export function filaComoTexto(f: FilaPedido): string {
  return (
    `Fila ${f.numero} · semana ${f.semana} · ${f.etapa} · pilar: ${f.pilar} · buyer persona: ${f.persona} · ` +
    `${f.canal} / ${f.formato}\n  Dolor: ${f.dolor}\n  Escena: ${f.escena}\n  Tema: ${f.tema}\n` +
    `  Objetivo: ${f.objetivo}\n  Llamado a la acción: ${f.llamadoAccion}`
  );
}

// RN-51, RN-55 y RN-63: reglas de redacción comunes a la muestra y a los
// lotes. Rebanada 9: el cuerpo parte del dolor de la fila, y cada campo se
// publica tal cual o alimenta una herramienta, con los largos de RN-63.
export const reglasRedaccion = `## Partes de cada pieza
- ideaCentral: lo que la pieza afirma o enseña, en una frase. Sale del tema de la fila.
- gancho: la primera línea, hasta 140 caracteres (lo que se ve antes de "ver más"). Nombra el dolor de la fila tal como lo vive quien lee, en su escena. Nada de "¿Sabías que…?" ni frases que sirvan para cualquier negocio.
- cuerpo: el texto que se publica, en este orden:
  1. nombra el dolor como lo vive quien lee;
  2. reconoce la escena de la fila;
  3. da algo útil que le sirve aunque nunca contrate (un criterio, un paso, una señal de alerta);
  4. solo si la etapa lo pide, conecta con el negocio y lleva al llamado a la acción.
  Usa el lenguaje de la buyer persona: sus palabras, sus objeciones y lo que el dueño dijo de sus clientes.
- cta: el llamado a la acción de la fila, escrito tal como se publica.
- hashtags: de 3 a 5, relevantes, en redes que los usan. Ninguno en blog, correo ni página.

## Cada campo se publica tal cual
Cada campo se publica tal cual o alimenta una herramienta (Canva, un generador de imágenes). Ninguno es una instrucción para una persona ni una indicación de montaje: nada de "Izquierda: …", "Explique…" ni "Aquí va…". Escribe para quien lee, no para quien diseña.

## Tipo de formato
Ubica el formato de la fila en uno de estos tipos y llena sus campos con los largos indicados (en palabras, salvo donde dice caracteres):
- CARRUSEL (carrusel, slides): de 5 a 10 diapositivas, una idea por diapositiva, hasta 25 palabras cada una. La primera nombra el dolor. Cuerpo de 30 a 80.
- VIDEO (reel, video, historia en video, TikTok): de 20 a 60 segundos. Cada escena trae lo que se ve (hasta 12 palabras) y lo que se dice (a unas 2,5 palabras por segundo: 30 segundos son unas 75 palabras en total). La primera escena nombra el dolor. Cuerpo de 30 a 80.
- IMAGEN (post con imagen, infografía, historia fija): titular sobre la imagen (hasta 8), apoyo (hasta 15) y descripción visual de 2 o 3 frases y hasta 40 palabras: qué se ve, la composición y el estilo, para que Canva o un generador de imágenes la entiendan sin contexto (en un diagrama: las cajas, las flechas y el elemento resaltado). Sin texto extra dentro de la imagen. Cuerpo de 80 a 150.
- TEXTO (publicación solo de texto, mensaje): solo las partes comunes. Cuerpo de 150 a 300.
- CORREO (correo, newsletter): asunto (hasta 50 caracteres) y preencabezado (de 40 a 90 caracteres). Cuerpo de 120 a 250.
- BLOG (artículo, blog): título (hasta 60 caracteres), meta descripción (hasta 155 caracteres), palabras clave y 4 subtítulos. El cuerpo es el borrador completo, de 700 a 900 palabras, escrito con la voz de la marca: introducción, las 4 secciones de 1 a 2 párrafos (cada subtítulo en su propia línea, escrito igual que en la lista) y cierre. No es un brief.
- PAGINA (página web, landing): titular (hasta 10), subtítulo (hasta 25) y de 3 a 5 títulos de sección. El cuerpo trae el texto final de cada sección, de 40 a 120 palabras, con su título en su propia línea, escrito igual que en la lista.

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
