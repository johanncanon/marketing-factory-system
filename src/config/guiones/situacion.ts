import type { GuionFase } from "@/src/dominio/tipos";

// GuionFase de Situación (RN-14). Fuente: docs/guiones/situacion.md
// (versión 1), secciones 1, 2, 3 y 5. Si el guion cambia, se transcribe de
// nuevo aquí y se sube la versión de los prompts afectados.

export const guionSituacion: GuionFase = {
  fase: "SITUACION",
  propositoGuion:
    "Entender dónde está hoy el negocio: qué vende, a quién, frente a quién, por dónde y con " +
    "qué números, en cada etapa del cliente",
  // 15 preguntas, contando la primera.
  maxTurnos: 15,
  // Una clave se pregunta como máximo 3 veces (1 + 2) (RN-16).
  maxRepreguntas: 2,
  primeraPregunta: {
    clave: "situacion.tieneClientes",
    textos: {
      USTED: "Para empezar, ¿su negocio ya tiene clientes?",
      TU: "Para empezar, ¿tu negocio ya tiene clientes?",
    },
    sugerencias: [
      "Todavía no, estoy por empezar a vender.",
      "Sí, pero son pocos y no compran muy seguido.",
      "Sí, tengo clientes que compran con frecuencia.",
    ],
  },
  temas: [
    {
      id: "clientes",
      nombreVisible: "Clientes actuales",
      guia: "La cubre la primera pregunta. Si la respuesta es ambigua, pregunta si hoy ya vende",
    },
    {
      id: "oferta",
      nombreVisible: "Lo que vende",
      guia:
        "Primero qué vende. Después, cuánto gasta en promedio un cliente por compra, con " +
        "sugerencias en rangos de dinero",
    },
    {
      id: "publico",
      nombreVisible: "Quién compra",
      guia: "Primero quién le compra hoy, si aplica. Después, a quién le gustaría venderle",
    },
    {
      id: "competencia",
      nombreVisible: "Competencia",
      guia: "A dónde va el cliente si no le compra a él",
    },
    {
      id: "canales",
      nombreVisible: "Dónde está presente",
      guia:
        "Dónde lo encuentran hoy (redes, mapas, local, web). Después, por dónde le llega la " +
        "mayoría de las ventas",
    },
    {
      id: "numeros",
      nombreVisible: "Números del negocio",
      guia:
        "Un número por pregunta, en este orden: seguidores, mensajes al mes, ventas al mes y " +
        "clientes que vuelven. Sugerencias en rangos. Si no lo sabe, no insistas",
    },
  ],
  jergaProhibida: [
    "RACE",
    "SOSTAC",
    "embudo",
    "funnel",
    "CTA",
    "buyer persona",
    "KPI",
    "engagement",
    "lead",
    "leads",
    "conversión",
    "fidelización",
    "segmento",
    "target",
  ],
};

export const guiones = { SITUACION: guionSituacion } as const;
