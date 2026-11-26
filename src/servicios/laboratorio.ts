import "server-only";
import { completarMensaje, crearMensaje, listarUltimosMensajes, marcarMensajeError } from "@/src/bd/mensajes";
import { buscarOCrearProyecto } from "@/src/bd/proyectos";
import { esquemaLabEjemplo, type SalidaLabEjemplo } from "@/src/ia/esquemas/lab-ejemplo";
import { transmitirEstructurado } from "@/src/ia/puerta";
import { armarPrompt, id as idPrompt, version as versionPrompt } from "@/src/ia/prompts/lab-ejemplo";
import type { Esfuerzo } from "@/src/ia/tareas";

// Laboratorio de streaming (rebanada 0c, RT-15 y RT-16). Sin lógica de
// negocio: solo prueba que un objeto se ve en vivo, se guarda al terminar
// aunque se cierre la pestaña y se recupera desde la base de datos.

export type { Esfuerzo };
export type ContenidoLaboratorio = SalidaLabEjemplo;

export type ParcialLaboratorio = {
  pregunta?: string;
  sugerencias?: (string | undefined)[];
};

// Eventos que viajan al navegador, uno por línea (NDJSON).
export type EventoLaboratorio =
  | { tipo: "inicio"; mensajeId: string }
  | { tipo: "primerTexto"; ms: number }
  | { tipo: "parcial"; valor: ParcialLaboratorio }
  | { tipo: "fin"; mensajeId: string; valor: ContenidoLaboratorio; costoMicroUsd: number }
  | { tipo: "error"; mensaje: string };

export type MensajeLaboratorio = {
  id: string;
  estado: "GENERANDO" | "LISTO" | "ERROR";
  contenido: ContenidoLaboratorio | null;
  creadoEn: Date;
  costoMicroUsd: number | null;
  esfuerzo: string | null;
};

const NOMBRE_PROYECTO = "Laboratorio";
const CANTIDAD_A_MOSTRAR = 10;

const codificador = new TextEncoder();
const linea = (evento: EventoLaboratorio) => codificador.encode(`${JSON.stringify(evento)}\n`);

function mensajeDe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function flujoDeEventos(eventos: EventoLaboratorio[]): ReadableStream<Uint8Array> {
  return new ReadableStream({
    start(controlador) {
      for (const evento of eventos) controlador.enqueue(linea(evento));
      controlador.close();
    },
  });
}

export async function generarEjemplo(esfuerzo: Esfuerzo): Promise<ReadableStream<Uint8Array>> {
  const inicio = Date.now();
  const proyecto = await buscarOCrearProyecto(NOMBRE_PROYECTO);
  const mensajeId = await crearMensaje(proyecto.id, "ASISTENTE");

  let llamada;
  try {
    llamada = await transmitirEstructurado({
      tarea: "lab.ejemplo",
      proyectoId: proyecto.id,
      versionPrompt: `${idPrompt}@${versionPrompt}`,
      esfuerzo,
      esquema: esquemaLabEjemplo,
      ...armarPrompt(),
    });
  } catch (error) {
    // Por ejemplo, el tope bloqueó la llamada antes de empezar.
    await marcarMensajeError(mensajeId);
    return flujoDeEventos([
      { tipo: "inicio", mensajeId },
      { tipo: "error", mensaje: mensajeDe(error) },
    ]);
  }

  // RT-15: el guardado no depende del navegador. La puerta consume el stream
  // hasta el final y aquí se guarda el resultado, haya o no quien lo lea.
  const guardado = llamada.resultado.then(
    async (r) => {
      await completarMensaje(mensajeId, r.valor, r.consumo.llamadaIaId);
      return r;
    },
    async (error: unknown) => {
      await marcarMensajeError(mensajeId);
      throw error;
    },
  );
  // Si el navegador se fue, nadie espera `guardado`: se evita el rechazo suelto.
  guardado.catch((error: unknown) => {
    console.error(`Laboratorio: el mensaje ${mensajeId} quedó en ERROR.`, error);
  });

  const { flujo } = llamada;
  let cancelado = false;

  return new ReadableStream<Uint8Array>({
    async start(controlador) {
      const enviar = (evento: EventoLaboratorio) => {
        if (!cancelado) controlador.enqueue(linea(evento));
      };
      enviar({ tipo: "inicio", mensajeId });
      try {
        let primerTextoEnviado = false;
        for await (const parcial of flujo) {
          if (cancelado) break;
          // RT-16: tiempo hasta el primer texto visible de la pregunta.
          if (!primerTextoEnviado && parcial.pregunta) {
            primerTextoEnviado = true;
            enviar({ tipo: "primerTexto", ms: Date.now() - inicio });
          }
          enviar({ tipo: "parcial", valor: parcial as ParcialLaboratorio });
        }
        const r = await guardado;
        enviar({ tipo: "fin", mensajeId, valor: r.valor, costoMicroUsd: r.consumo.costoMicroUsd });
      } catch (error) {
        enviar({ tipo: "error", mensaje: mensajeDe(error) });
      } finally {
        if (!cancelado) controlador.close();
      }
    },
    cancel() {
      // El navegador se desconectó. La generación y el guardado siguen.
      cancelado = true;
    },
  });
}

export async function ultimosMensajesLaboratorio(): Promise<MensajeLaboratorio[]> {
  const proyecto = await buscarOCrearProyecto(NOMBRE_PROYECTO);
  const mensajes = await listarUltimosMensajes(proyecto.id, CANTIDAD_A_MOSTRAR);
  return mensajes.map((m) => {
    const contenido = esquemaLabEjemplo.safeParse(m.contenido);
    return {
      id: m.id,
      estado: m.estado,
      contenido: contenido.success ? contenido.data : null,
      creadoEn: m.creadoEn,
      costoMicroUsd: m.costoMicroUsd,
      esfuerzo: m.esfuerzo,
    };
  });
}

// El laboratorio existe solo en desarrollo; en producción responde 404.
export function laboratorioDisponible(): boolean {
  return process.env.NODE_ENV !== "production";
}
