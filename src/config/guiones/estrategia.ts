import type { GuionFase } from "@/src/dominio/tipos";
import { jergaBase } from "./jerga";

// GuionFase de Estrategia (RN-14). Fuente: docs/v1/guiones/estrategia.md
// (versión 1), secciones 1, 2 y 3. Si el guion cambia, se transcribe de
// nuevo aquí y se sube la versión de los prompts afectados.

export const guionEstrategia: GuionFase = {
  fase: "ESTRATEGIA",
  propositoGuion:
    "Definir a quién le habla el negocio, por qué deberían elegirlo, de qué temas va a hablar " +
    "y cómo quiere sonar",
  maxTurnos: 10,
  maxRepreguntas: 2,
  primeraPregunta: {
    clave: "estrategia.publicoObjetivo",
    textos: {
      USTED: "¿A qué tipo de personas quiere llegar con este plan?",
      TU: "¿A qué tipo de personas quieres llegar con este plan?",
    },
    sugerencias: [
      "A las personas que ya me compran, para que vengan más.",
      "A gente nueva que todavía no me conoce.",
      "Todavía no lo tengo claro.",
    ],
  },
  temas: [
    {
      id: "publico",
      nombreVisible: "A quién le habla",
      guia:
        "La cubre la primera pregunta. Usa lo que se dijo en Situación sobre quién compra y a " +
        "quién le gustaría venderle",
    },
    {
      id: "valor",
      nombreVisible: "Por qué elegirlo",
      guia: "Por qué alguien debería comprarle a él y no a la competencia",
    },
    {
      id: "contenido",
      nombreVisible: "De qué va a hablar",
      guia:
        "De qué temas puede hablar siempre en sus redes. Las sugerencias son temas concretos de " +
        "su negocio. Se buscan entre 3 y 5 temas",
    },
    {
      id: "estilo",
      nombreVisible: "Cómo quiere sonar",
      guia:
        "Primero cómo quiere sonar (cercano, divertido, experto…). Después si la marca les " +
        "habla de tú o de usted a sus clientes",
    },
  ],
  // Jerga extra de esta fase (docs/v1/guiones/estrategia.md, sección 1).
  jergaProhibida: [...jergaBase, "propuesta de valor", "pilares", "público objetivo", "ROI"],
};
