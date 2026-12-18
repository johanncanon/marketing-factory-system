import type { GuionFase } from "@/src/dominio/tipos";
import { jergaBase } from "./jerga";

// GuionFase de Control (RN-14, RN-21: solo límites reales). Fuente:
// docs/v1/guiones/control.md (versión 1), secciones 1, 2 y 3. Si el guion
// cambia, se transcribe de nuevo aquí y se sube la versión de los prompts
// afectados.

export const guionControl: GuionFase = {
  fase: "CONTROL",
  propositoGuion:
    "Saber qué mide hoy el dueño, con qué lo mide y cada cuánto podrá revisar resultados",
  maxTurnos: 6,
  maxRepreguntas: 2,
  primeraPregunta: {
    clave: "control.queMideHoy",
    textos: {
      USTED:
        "¿Hoy revisa de alguna forma cómo le va al negocio, por ejemplo las ventas o los seguidores?",
      TU: "¿Hoy revisas de alguna forma cómo le va al negocio, por ejemplo las ventas o los seguidores?",
    },
    sugerencias: [
      "Sí, cuento las ventas del día en la caja.",
      "Miro los seguidores de vez en cuando.",
      "No, la verdad no reviso nada.",
    ],
  },
  temas: [
    {
      id: "medicion",
      nombreVisible: "Qué revisa hoy",
      guia:
        "La cubre la primera pregunta. Si revisa algo, el entrevistador puede preguntar dónde " +
        "lo mira",
    },
    {
      id: "revision",
      nombreVisible: "Cada cuánto revisará",
      guia: "Cada cuánto podrá sentarse a mirar los resultados del plan",
    },
  ],
  jergaProhibida: jergaBase,
};
