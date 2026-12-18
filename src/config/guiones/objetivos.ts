import type { GuionFase } from "@/src/dominio/tipos";
import { jergaBase } from "./jerga";

// GuionFase de Objetivos (RN-14). Fuente: docs/v1/guiones/objetivos.md
// (versión 1), secciones 1, 2 y 3. Si el guion cambia, se transcribe de
// nuevo aquí y se sube la versión de los prompts afectados.

export const guionObjetivos: GuionFase = {
  fase: "OBJETIVOS",
  propositoGuion:
    "Saber qué quiere lograr el dueño, en cuánto tiempo y qué es lo más urgente, con una meta " +
    "concreta por etapa del cliente",
  maxTurnos: 12,
  maxRepreguntas: 2,
  primeraPregunta: {
    clave: "objetivos.metaPrincipal",
    textos: {
      USTED: "¿Qué es lo más importante que quiere lograr con este plan?",
      TU: "¿Qué es lo más importante que quieres lograr con este plan?",
    },
    sugerencias: [
      "Que más gente conozca el negocio.",
      "Vender más cada mes.",
      "Que mis clientes vuelvan más seguido.",
    ],
  },
  temas: [
    {
      id: "meta",
      nombreVisible: "Meta principal",
      guia:
        "La cubre la primera pregunta. Después pregunta en cuántos meses quiere verla cumplida",
    },
    {
      id: "prioridad",
      nombreVisible: "Lo más urgente",
      guia:
        "Qué necesita primero: que lo conozcan, que le escriban, vender o que los clientes " +
        "vuelvan. Dilo con esas palabras, nunca con los nombres de las etapas",
    },
    {
      id: "metas",
      nombreVisible: "Metas con número",
      guia:
        "Una meta por pregunta, con número y fecha si es posible. Usa los números de Situación " +
        "para sugerir rangos realistas. Si no sabe, no insistas",
    },
  ],
  jergaProhibida: jergaBase,
};
