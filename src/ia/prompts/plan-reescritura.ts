import "server-only";
import type { Ficha } from "../esquemas/plan-ficha";
import type { Persona } from "../esquemas/plan-personas";
import type { Pieza } from "../esquemas/plan-pieza";
import type { MensajeIa, SistemaIa } from "../puerta";
import {
  datosMarcaComoTexto,
  fichaComoTexto,
  filaRedactorComoTexto,
  personasComoTexto,
  reglasComunes,
  reglasRedaccion,
  reglasTonoEntrevista,
  type DatoMarca,
  type FilaPedido,
} from "./plan-comun";

// Prompt de la tarea plan.reescritura (RN-53): corrige una pieza que falló el
// chequeo, con el paquete de la nota 8 (buyer persona, muestra del mismo canal y
// formato, datos de la marca), los problemas encontrados y los ganchos ya
// usados. Versión 2 (rebanada 8, RN-58): el gancho de reglasRedaccion habla
// de la buyer persona y de quien lee. Versión 3 (rebanada 9): reglasRedaccion
// parte del dolor de la fila y trae los contenedores y largos por formato
// (RN-63). Versión 4 (rebanada B, RN-50, RN-51 y RN-55): la fila trae su
// tipo, su intención y su fórmula, que ordena la pieza; la muestra es
// referencia de tono y de largo, no de estructura; el tono sigue siendo el de
// la entrevista. Sube `version` cada vez que cambie el texto.
export const id = "plan.reescritura";
export const version = "4";

const instrucciones = `Eres un redactor publicitario senior. Corriges una pieza del calendario de contenidos de un pequeño negocio que no pasó la revisión del editor.

Corrige cada problema señalado. Conserva lo que estaba bien: la idea de la fila, su llamado a la acción, su tipo, su fórmula y lo que la pieza ya hacía bien. Si una afirmación no está respaldada, quítala o cámbiala por algo que la ficha o los datos de la marca sí digan; nunca inventes otra.

La pieza de muestra del mismo canal y formato es referencia de tono y de largo, no de estructura: la estructura la da la fórmula de la fila. No copies sus frases. El gancho no puede repetir ni parafrasear ninguno de los ganchos ya usados.

En "origen" escribe las claves exactas, entre corchetes en la lista de datos de la marca, de los datos en que se apoya la pieza. Al menos una. Solo claves de esa lista.

${reglasTonoEntrevista}

${reglasRedaccion}

${reglasComunes}`;

export function armarPrompt(p: {
  ficha: Ficha;
  datosMarca: DatoMarca[];
  persona: Persona;
  muestra: Pieza | null;
  fila: FilaPedido;
  pieza: Pieza;
  problemas: string[];
  ganchosUsados: string[];
}): { sistema: SistemaIa; mensajes: MensajeIa[] } {
  const ganchos = p.ganchosUsados.length ? p.ganchosUsados.map((g) => `- ${g}`).join("\n") : "- (ninguno)";
  return {
    sistema: {
      estable:
        `${instrucciones}\n\n# Paquete del proyecto\n\nFicha aprobada:\n\n${fichaComoTexto(p.ficha)}\n\n` +
        `Datos de la marca, con las palabras del dueño:\n${datosMarcaComoTexto(p.datosMarca)}`,
      variable:
        `Buyer persona de la pieza:\n${personasComoTexto({ personas: [p.persona] })}\n\n` +
        `Muestra aprobada del mismo canal y formato:\n${p.muestra ? JSON.stringify(p.muestra) : "(no hay)"}\n\n` +
        `Ganchos ya usados (no los repitas):\n${ganchos}`,
    },
    mensajes: [
      {
        rol: "user",
        texto:
          `Fila del calendario:\n${filaRedactorComoTexto(p.fila)}\n\n` +
          `Pieza que no pasó la revisión (JSON):\n${JSON.stringify(p.pieza)}\n\n` +
          `Problemas encontrados:\n${p.problemas.map((x) => `- ${x}`).join("\n")}\n\n` +
          "Reescribe la pieza corrigiendo esos problemas.",
      },
    ],
  };
}
