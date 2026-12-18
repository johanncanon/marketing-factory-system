import type { GuionFase } from "@/src/dominio/tipos";
import { jergaBase } from "./jerga";

// GuionFase de Táctica (RN-14). Fuente: docs/v1/guiones/tactica.md (versión 1),
// secciones 1, 2 y 3. Si el guion cambia, se transcribe de nuevo aquí y se
// sube la versión de los prompts afectados.

export const guionTactica: GuionFase = {
  fase: "TACTICA",
  propositoGuion:
    "Saber dónde quiere estar el negocio y con qué recursos reales cuenta: dinero, personas, " +
    "tiempo y formatos que puede producir",
  maxTurnos: 10,
  maxRepreguntas: 2,
  primeraPregunta: {
    clave: "tactica.canalesQuiere",
    textos: {
      USTED: "¿En qué redes o medios le gustaría que estuviera el negocio?",
      TU: "¿En qué redes o medios te gustaría que estuviera el negocio?",
    },
    sugerencias: [
      "En Instagram y WhatsApp.",
      "En Facebook y Google Maps.",
      "En los que mejor me funcionen, no sé cuáles.",
    ],
  },
  temas: [
    {
      id: "canales",
      nombreVisible: "Dónde va a estar",
      guia:
        "La cubre la primera pregunta. Si menciona canales que no quiere usar, se guardan solos",
    },
    {
      id: "recursos",
      nombreVisible: "Con qué cuenta",
      guia:
        "Una cosa por pregunta: cuánto dinero puede invertir al mes (incluye \"nada por ahora\" " +
        "como sugerencia), quién hará el contenido y cuántas horas a la semana le puede dedicar",
    },
    {
      id: "formatos",
      nombreVisible: "Qué puede producir",
      guia: "Qué puede hacer de verdad: fotos, videos cortos, textos, historias…",
    },
  ],
  jergaProhibida: jergaBase,
};
