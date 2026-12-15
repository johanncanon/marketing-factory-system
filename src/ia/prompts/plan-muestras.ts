import "server-only";
import type { Ficha } from "../esquemas/plan-ficha";
import type { Personas } from "../esquemas/plan-personas";
import type { VozTonoMarca } from "../esquemas/plan-pieza";
import type { MensajeIa, SistemaIa } from "../puerta";
import {
  datosMarcaComoTexto,
  fichaComoTexto,
  filaRedactorComoTexto,
  pedido,
  personasComoTexto,
  reglasComunes,
  reglasRedaccion,
  reglasVozMarca,
  vozTonoMarcaComoTexto,
  type DatoMarca,
  type FilaPedido,
  type Regeneracion,
} from "./plan-comun";

// Prompt de la tarea plan.muestras (RN-49 y RN-55). Entradas: la ficha y
// las buyer personas aprobadas, los datos originales de la marca con sus
// citas, la voz y tono de marca recién escrita (plan.vozTonoMarca) y una fila
// del esqueleto por cada combinación de canal y formato. Versión 3 (rebanada
// 8, RN-58): "buyer persona" nombra al grupo y "quien lee" a la persona real
// que ve la pieza. Versión 4 (rebanada 8): la voz y tono de marca sale antes,
// en su propia llamada, y aquí llega hecha; este prompt escribe solo las
// piezas. Versión 5 (rebanada 9, RN-51, RN-63 y RN-65): reglasRedaccion
// parte del dolor de la fila y trae los contenedores y largos por formato.
// Versión 6 (rebanada B, RN-50, RN-51 y RN-55): cada fila trae su tipo, su
// intención y su fórmula; la fórmula ordena la pieza y la voz se aplica a lo
// que lee o escucha el público. Sube `version` cada vez que cambie el texto.
export const id = "plan.muestras";
export const version = "6";

// RN-55: regla de voz exclusiva de la muestra, que recibe la voz y tono de
// marca completa.
const reglasVozMuestra = `## La voz y tono de marca manda
- La voz y tono de marca manda sobre todo lo demás. El tono de cada buyer persona dice cómo escribir para ese grupo, no palabras que copiar: no repitas sus frases en las piezas.
- Ninguna pieza usa una frase de la lista prohibido, ni una variante de ella.`;

const instrucciones = `Eres un redactor publicitario senior. Escribes la muestra de contenidos de un pequeño negocio: una pieza completa por cada combinación de canal y formato de su calendario.

La muestra es el modelo que un redactor más rápido copiará para escribir todas las demás piezas del calendario. Lo que hagas aquí se repetirá decenas de veces, para bien o para mal.

La marca ya tiene su voz y tono escritos. Cada pieza los ejemplifica: se nota la personalidad, el ritmo y la postura de la marca, con el ajuste de su buyer persona. Escribe una pieza por cada fila del pedido, siguiendo su tema, su objetivo, su llamado a la acción, su tipo, su intención y su fórmula, para su buyer persona y su etapa.

${reglasVozMuestra}

${reglasVozMarca}

${reglasRedaccion}

${reglasComunes}`;

export function armarPrompt(p: {
  ficha: Ficha;
  personas: Personas;
  datosMarca: DatoMarca[];
  vozTonoMarca: VozTonoMarca;
  filas: FilaPedido[];
  regeneracion: Regeneracion;
}): { sistema: SistemaIa; mensajes: MensajeIa[] } {
  return {
    sistema: {
      estable: instrucciones,
      variable:
        `Ficha aprobada:\n\n${fichaComoTexto(p.ficha)}\n\n` +
        `Buyer personas aprobadas:\n${personasComoTexto(p.personas)}\n\n` +
        `Datos de la marca, con las palabras del dueño:\n${datosMarcaComoTexto(p.datosMarca)}\n\n` +
        `Voz y tono de marca:\n\n${vozTonoMarcaComoTexto(p.vozTonoMarca)}`,
    },
    mensajes: [
      {
        rol: "user",
        texto: pedido(
          `Escribe la muestra: una pieza por cada una de estas filas.\n\n${p.filas.map((f) => filaRedactorComoTexto(f)).join("\n\n")}`,
          p.regeneracion,
        ),
      },
    ],
  };
}
