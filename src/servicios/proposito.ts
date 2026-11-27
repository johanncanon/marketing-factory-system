import "server-only";
import {
  actualizarTexto,
  confirmarProposito as confirmarEnBd,
  guardarBorrador,
  obtenerProposito,
  type PropositoGuardado,
} from "@/src/bd/propositos";
import { catalogo } from "@/src/config/catalogo";
import { guionSituacion } from "@/src/config/guiones/situacion";
import {
  clavesSinResolver,
  puedeEditarProposito,
  puedeRedactarProposito,
  type EstadoProposito,
} from "@/src/dominio/proposito";
import { transmitirTexto } from "@/src/ia/puerta";
import * as promptProposito from "@/src/ia/prompts/fase-proposito-refinado";
import { cargarFase, mensajesValidos } from "./entrevista";

// Propósito refinado de la fase Situación (rebanada 2, RN-17 y RN-18). Las
// otras fases llegan en la rebanada 3.

const guion = guionSituacion;
const FASE = guion.fase;

export type { EstadoProposito, PropositoGuardado };

function registrarError(contexto: string, error: unknown): void {
  console.error(`Propósito: ${contexto}.`, error instanceof Error ? error.message : error);
}

function mensajeDe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function textoValido(texto: string): string {
  const limpio = texto.trim();
  if (limpio.length === 0) throw new Error("El propósito está vacío.");
  return limpio;
}

export async function obtenerPropositoSituacion(proyectoId: string): Promise<PropositoGuardado | null> {
  return obtenerProposito(proyectoId, FASE);
}

export type Redaccion = {
  flujo: AsyncIterable<string>;
  // El texto guardado como BORRADOR.
  resultado: Promise<string>;
};

// RN-17: con la fase cerrada, Sonnet redacta el borrador en streaming a
// partir de los datos vigentes y los mensajes de la fase. Al terminar se
// guarda como BORRADOR, aunque nadie lea el flujo. Si llega truncado, con
// rechazo, con error o vacío, no se guarda nada.
export async function redactarProposito(proyectoId: string): Promise<Redaccion> {
  const [{ mensajes, cobertura }, actual] = await Promise.all([
    cargarFase(proyectoId),
    obtenerProposito(proyectoId, FASE),
  ]);
  const faseCerrada = cobertura.cierre.cierra;
  if (!puedeRedactarProposito({ faseCerrada, estadoActual: actual?.estado ?? null })) {
    throw new Error(
      faseCerrada
        ? "El propósito ya está confirmado: se edita a mano."
        : "La fase todavía no ha cerrado.",
    );
  }

  const llamada = await transmitirTexto({
    tarea: "fase.propositoRefinado",
    proyectoId,
    versionPrompt: `${promptProposito.id}@${promptProposito.version}`,
    // Se redacta pocas veces por fase: el caché no compensa su sobrecosto.
    marcarCache: false,
    ...promptProposito.armarPrompt({
      guion,
      catalogo,
      vigentes: Object.values(cobertura.vigentes),
      sinResolver: clavesSinResolver(catalogo, FASE, cobertura.estados),
      conversacion: mensajesValidos(mensajes).map((m) => ({ rol: m.rol, texto: m.texto })),
    }),
  });

  const resultado = llamada.resultado.then(async (r) => {
    const texto = textoValido(r.valor);
    await guardarBorrador(proyectoId, FASE, texto);
    return texto;
  });
  // Si nadie espera el resultado (el navegador se fue), se evita el rechazo suelto.
  resultado.catch((error: unknown) => registrarError("el borrador no se guardó", error));

  return { flujo: llamada.flujo, resultado };
}

// Eventos que viajan al navegador, uno por línea (NDJSON).
export type EventoProposito =
  | { tipo: "texto"; delta: string }
  | { tipo: "fin"; texto: string }
  | { tipo: "error"; mensaje: string };

const codificador = new TextEncoder();

// RN-17 en streaming. Si el navegador se desconecta, la redacción sigue y el
// borrador se guarda igual: al recargar, se ve desde la base de datos.
export function transmitirProposito(proyectoId: string): ReadableStream<Uint8Array> {
  let cancelado = false;

  return new ReadableStream<Uint8Array>({
    async start(controlador) {
      const enviar = (evento: EventoProposito) => {
        if (!cancelado) controlador.enqueue(codificador.encode(`${JSON.stringify(evento)}\n`));
      };
      try {
        const r = await redactarProposito(proyectoId);
        for await (const delta of r.flujo) {
          // La puerta sigue consumiendo el stream y el borrador se guarda igual.
          if (cancelado) break;
          enviar({ tipo: "texto", delta });
        }
        enviar({ tipo: "fin", texto: await r.resultado });
      } catch (error) {
        registrarError("la redacción falló", error);
        enviar({ tipo: "error", mensaje: mensajeDe(error) });
      } finally {
        if (!cancelado) controlador.close();
      }
    },
    cancel() {
      cancelado = true;
    },
  });
}

async function revisarQueExiste(proyectoId: string): Promise<void> {
  const actual = await obtenerProposito(proyectoId, FASE);
  if (!puedeEditarProposito(actual?.estado ?? null)) {
    throw new Error("Todavía no hay un propósito para esta fase.");
  }
}

// RN-17: al confirmar, el texto (con las ediciones del consultor) queda como
// definitivo.
export async function confirmarProposito(
  proyectoId: string,
  texto: string,
  ahora: Date = new Date(),
): Promise<void> {
  const limpio = textoValido(texto);
  await revisarQueExiste(proyectoId);
  await confirmarEnBd(proyectoId, FASE, limpio, ahora);
}

// RN-18: el propósito se edita también después de confirmado; conserva su
// estado. La marca "desactualizado" (RN-19) llega en la rebanada 4.
export async function editarProposito(proyectoId: string, texto: string): Promise<void> {
  const limpio = textoValido(texto);
  await revisarQueExiste(proyectoId);
  await actualizarTexto(proyectoId, FASE, limpio);
}
