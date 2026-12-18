import type { GuionFase } from "@/src/dominio/tipos";
import { jergaBase } from "./jerga";

// GuionFase de Acción (RN-14, RN-21: solo límites reales). Fuente:
// docs/v1/guiones/accion.md (versión 1), secciones 1, 2 y 3. Si el guion
// cambia, se transcribe de nuevo aquí y se sube la versión de los prompts
// afectados.

export const guionAccion: GuionFase = {
  fase: "ACCION",
  propositoGuion:
    "Saber cuándo empieza el plan, a qué ritmo se puede publicar, quién aprueba y qué fechas " +
    "importan",
  maxTurnos: 8,
  maxRepreguntas: 2,
  primeraPregunta: {
    clave: "accion.fechaInicio",
    textos: {
      USTED: "¿Cuándo le gustaría empezar con el plan?",
      TU: "¿Cuándo te gustaría empezar con el plan?",
    },
    sugerencias: ["Lo antes posible, este mismo mes.", "El próximo mes.", "Cuando abra el negocio."],
  },
  temas: [
    { id: "inicio", nombreVisible: "Cuándo empieza", guia: "La cubre la primera pregunta" },
    {
      id: "ritmo",
      nombreVisible: "Cada cuánto publica",
      guia:
        "Cuántas publicaciones por semana puede sostener. Sugiere rangos realistas según las " +
        "horas por semana de Táctica",
    },
    {
      id: "aprobacion",
      nombreVisible: "Quién aprueba",
      guia: "Quién da el visto bueno antes de publicar",
    },
    {
      id: "fechas",
      nombreVisible: "Fechas importantes",
      guia:
        "Fechas propias del negocio (aniversario, temporada alta) y fechas comerciales comunes. " +
        "\"Ninguna\" es una respuesta válida",
    },
  ],
  jergaProhibida: jergaBase,
};
