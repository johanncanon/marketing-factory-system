import type { VozTonoMarca } from "./plan-pieza";

// Voz y tono de marca válida para las pruebas (RN-49). Solo la usan los archivos
// *.test.ts: no es contenido real de ningún proyecto.
export function vozTonoMarcaEjemplo(personas: string[] = ["Laura"]): VozTonoMarca {
  const eje = { posicion: 2, explicacion: "Habla claro y sin rodeos", origen: ["estrategia.tonoMarca"] };
  return {
    personalidad: [
      { es: "Experta", noEs: "Académica", origen: ["ficha"] },
      { es: "Cercana", noEs: "Confianzuda", origen: ["estrategia.tonoMarca"] },
      { es: "Sobria", noEs: "Fría", origen: ["estrategia.tonoMarca"] },
    ],
    ejesTono: { formalCasual: eje, serioDivertido: eje, respetuosoIrreverente: eje, sobrioEntusiasta: eje },
    personaGramatical: { valor: "NOSOTROS", origen: ["ficha"] },
    ritmo: { texto: "Frases cortas y párrafos de dos líneas", origen: ["estrategia.tonoMarca"] },
    tecnicismos: { texto: "Se explican con un ejemplo del día a día", origen: ["ficha"] },
    metaforas: { texto: "sin dato", origen: [] },
    posturas: [{ texto: "sin dato", origen: [] }],
    premium: { texto: "sin dato", origen: [] },
    ajustePorPersona: personas.map((persona) => ({ persona, ajuste: "Más directo", origen: ["ficha"] })),
    prohibido: ["soluciones a la medida", "se lo explico sencillo"],
  };
}
