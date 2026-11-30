import "server-only";
import { guardarDatos, listarDatosProyecto } from "@/src/bd/datos-estructurados";
import { sumarCostoProyecto } from "@/src/bd/llamadas-ia";
import {
  completarPregunta,
  crearPreguntaFija,
  crearPreguntaGenerando,
  crearRespuesta,
  fasesConMensajes,
  listarMensajesFase,
  marcarExtraccion,
  marcarMensajeError,
  type MensajeEntrevista,
} from "@/src/bd/mensajes";
import { listarPropositos, obtenerProposito } from "@/src/bd/propositos";
import { obtenerProyecto, type Proyecto } from "@/src/bd/proyectos";
import { catalogo } from "@/src/config/catalogo";
import { obtenerEntorno } from "@/src/config/entorno";
import { guiones, nombresFase } from "@/src/config/guiones";
import {
  agruparPorFase,
  aplicarSupuestos,
  avisoDeGasto,
  citaValida,
  CITA_NO_SE,
  CLAVE_OBSERVACIONES,
  coberturaFase,
  combinarObservaciones,
  datosPorNoSe,
  datosVigentes,
  revisarPregunta,
  valorValido,
  type EstadoTema,
  type MotivoCierre,
} from "@/src/dominio/entrevista";
import {
  entrevistaCompleta,
  faseActual,
  fasesSostac,
  numeroFase,
  puedeContinuar,
  siguienteFase,
  type FaseSostac,
} from "@/src/dominio/fases";
import type { EstadoProposito } from "@/src/dominio/proposito";
import type { DatoGuardado, DatoNuevo, Fase, GuionFase, TratoEntrevista } from "@/src/dominio/tipos";
import { crearEsquemaExtraer } from "@/src/ia/esquemas/entrevista-extraer";
import {
  crearEsquemaSiguientePregunta,
  type SalidaSiguientePregunta,
} from "@/src/ia/esquemas/entrevista-siguiente-pregunta";
import { generarEstructurado, transmitirEstructurado } from "@/src/ia/puerta";
import * as promptExtraer from "@/src/ia/prompts/entrevista-extraer";
import * as promptPregunta from "@/src/ia/prompts/entrevista-siguiente-pregunta";

// Motor de la entrevista (rebanadas 1a y 3). Coordina dominio, IA y base de
// datos siguiendo los cinco pasos de RN-15, en la fase en curso (RN-25). Sin
// pantalla: la usan el script de consola y la ruta de streaming.

const clavesCatalogo = catalogo.map((c) => c.clave) as [string, ...string[]];

export type { MotivoCierre, EstadoTema };

// --- Ayudas -----------------------------------------------------------------

async function proyectoOFalla(proyectoId: string): Promise<Proyecto> {
  const proyecto = await obtenerProyecto(proyectoId);
  if (!proyecto) throw new Error(`No existe el proyecto ${proyectoId}.`);
  return proyecto;
}

// Mensajes que cuentan en la conversación: las preguntas que se generaron
// con error o siguen generándose no cuentan como turno.
export function mensajesValidos(mensajes: MensajeEntrevista[]): MensajeEntrevista[] {
  return mensajes.filter((m) => m.estado === "LISTO");
}

function preguntasHechas(mensajes: MensajeEntrevista[]): string[][] {
  return mensajesValidos(mensajes)
    .filter((m) => m.rol === "ASISTENTE")
    .map((m) => m.claves);
}

// RN-25: la fase en curso es la última que ya empezó.
export async function faseEnCurso(
  proyectoId: string,
): Promise<{ fase: FaseSostac; guion: GuionFase }> {
  const fase = faseActual(await fasesConMensajes(proyectoId));
  return { fase, guion: guiones[fase] };
}

// Mensajes de la fase en curso y datos de todo el proyecto: la cobertura solo
// mira las claves de la fase, pero las condiciones (RN-20), las
// observaciones y los datos dichos en otra fase (RN-22) vienen de todas.
export async function cargarFase(proyectoId: string) {
  const { fase, guion } = await faseEnCurso(proyectoId);
  const [mensajes, datos] = await Promise.all([
    listarMensajesFase(proyectoId, fase),
    listarDatosProyecto(proyectoId),
  ]);
  const cobertura = coberturaFase({ guion, catalogo, datos, preguntas: preguntasHechas(mensajes) });
  return { fase, guion, mensajes, datos, cobertura };
}

// RN-22: cada dato se guarda en la fase de su clave.
async function guardarPorFase(proyectoId: string, mensajeId: string, datos: DatoNuevo[]): Promise<void> {
  for (const grupo of agruparPorFase(datos, catalogo)) {
    await guardarDatos(proyectoId, grupo.fase, mensajeId, grupo.datos);
  }
}

// La pregunta que espera respuesta: el último mensaje válido es del asistente.
function preguntaPendiente(mensajes: MensajeEntrevista[]): MensajeEntrevista {
  const ultimo = mensajesValidos(mensajes).at(-1);
  if (!ultimo) throw new Error("La entrevista no ha empezado.");
  if (ultimo.rol !== "ASISTENTE") throw new Error("No hay una pregunta esperando respuesta.");
  return ultimo;
}

// Si el extractor repite una clave en la misma respuesta, queda la última.
function unoPorClave(datos: DatoNuevo[]): DatoNuevo[] {
  return [...new Map(datos.map((d) => [d.clave, d])).values()];
}

function registrarError(contexto: string, error: unknown): void {
  console.error(`Entrevista: ${contexto}.`, error instanceof Error ? error.message : error);
}

// --- Casos de uso -------------------------------------------------------------

// RN-14: la primera pregunta de cada fase es fija, según el trato, y no usa IA.
async function crearPrimeraPregunta(proyecto: Proyecto, fase: FaseSostac): Promise<void> {
  const { primeraPregunta } = guiones[fase];
  await crearPreguntaFija(proyecto.id, fase, {
    texto: primeraPregunta.textos[proyecto.tratoEntrevista],
    claves: [primeraPregunta.clave],
    sugerencias: primeraPregunta.sugerencias,
  });
}

// RN-14, RN-20: empieza la fase en curso si todavía no tiene mensajes.
export async function iniciarEntrevista(proyectoId: string): Promise<void> {
  const proyecto = await proyectoOFalla(proyectoId);
  const { fase } = await faseEnCurso(proyectoId);
  const mensajes = await listarMensajesFase(proyectoId, fase);
  if (mensajes.length > 0) return;
  await crearPrimeraPregunta(proyecto, fase);
}

// RN-25: con el propósito de la fase en curso confirmado, empieza la fase
// siguiente con su primera pregunta fija. No se pueden saltar fases.
export async function continuarEntrevista(proyectoId: string): Promise<void> {
  const proyecto = await proyectoOFalla(proyectoId);
  const { fase } = await faseEnCurso(proyectoId);
  const proposito = await obtenerProposito(proyectoId, fase);
  const siguiente = siguienteFase(fase);
  if (!puedeContinuar({ fase, estadoProposito: proposito?.estado ?? null }) || !siguiente) {
    throw new Error("Para continuar, primero hay que confirmar el propósito de esta fase.");
  }
  await crearPrimeraPregunta(proyecto, siguiente);
}

export type ResultadoExtraccion = {
  datos: DatoNuevo[];
  descartados: DatoNuevo[];
  costoMicroUsd: number;
};

// RN-15 paso 2 y RN-22: Haiku extrae pares clave-valor con su cita y el
// código descarta los que tienen una cita o un valor inválido. No guarda
// nada: lo usan procesarRespuesta y la evaluación del extractor.
export async function extraerDatos(p: {
  proyectoId: string;
  pregunta: string;
  claves: string[];
  respuesta: string;
}): Promise<ResultadoExtraccion> {
  const r = await generarEstructurado({
    tarea: "entrevista.extraer",
    proyectoId: p.proyectoId,
    versionPrompt: `${promptExtraer.id}@${promptExtraer.version}`,
    esquema: crearEsquemaExtraer(clavesCatalogo),
    marcarCache: true,
    ...promptExtraer.armarPrompt({ catalogo, ...p }),
  });
  const propuestos: DatoNuevo[] = r.valor.datos.map((d) => ({
    clave: d.clave,
    estado: d.estado,
    valor: d.estado === "RESPONDIDO" ? d.valor : null,
    cita: d.cita,
    // RN-22: la duda solo aplica a un dato respondido.
    tentativo: d.estado === "RESPONDIDO" && d.tentativo,
  }));
  const datos: DatoNuevo[] = [];
  const descartados: DatoNuevo[] = [];
  for (const dato of propuestos) {
    const valido = citaValida(dato.cita, p.respuesta) && valorValido(dato, catalogo);
    (valido ? datos : descartados).push(dato);
  }
  return { datos, descartados, costoMicroUsd: r.consumo.costoMicroUsd };
}

// RN-23: si la extracción falla, se reintenta una vez; si vuelve a fallar, el
// mensaje queda SIN_EXTRAER y la entrevista sigue.
async function extraerYGuardar(
  proyectoId: string,
  mensajeId: string,
  pregunta: MensajeEntrevista,
  respuesta: string,
  descartarClaves: Set<string> = new Set(),
): Promise<boolean> {
  for (let intento = 1; intento <= 2; intento += 1) {
    try {
      const r = await extraerDatos({
        proyectoId,
        pregunta: pregunta.texto,
        claves: pregunta.claves,
        respuesta,
      });
      // RN-12: un DESCONOCIDO sobre una decisión queda como SUPUESTO.
      const nuevos = aplicarSupuestos(
        unoPorClave(r.datos).filter((d) => !descartarClaves.has(d.clave)),
        catalogo,
      );
      const vigentes = datosVigentes(await listarDatosProyecto(proyectoId));
      await guardarPorFase(proyectoId, mensajeId, combinarObservaciones(nuevos, vigentes));
      await marcarExtraccion(mensajeId, "OK");
      return true;
    } catch (error) {
      registrarError(`la extracción del mensaje ${mensajeId} falló (intento ${intento})`, error);
    }
  }
  await marcarExtraccion(mensajeId, "SIN_EXTRAER");
  return false;
}

export type ResultadoRespuesta = {
  mensajeId: string;
  extraccion: "OK" | "SIN_EXTRAER";
};

// RN-15 pasos 1 a 3: guarda la respuesta y extrae sus datos. La cobertura y
// el cierre se calculan en siguientePregunta.
export async function procesarRespuesta(
  proyectoId: string,
  texto: string,
  sugerenciasUsadas: number[] = [],
): Promise<ResultadoRespuesta> {
  const respuesta = texto.trim();
  if (respuesta.length === 0) throw new Error("La respuesta está vacía.");
  const { fase } = await faseEnCurso(proyectoId);
  const pregunta = preguntaPendiente(await listarMensajesFase(proyectoId, fase));
  const mensajeId = await crearRespuesta(proyectoId, fase, respuesta, sugerenciasUsadas, "PENDIENTE");
  const ok = await extraerYGuardar(proyectoId, mensajeId, pregunta, respuesta);
  return { mensajeId, extraccion: ok ? "OK" : "SIN_EXTRAER" };
}

// RN-12: "No sé" deja las claves de la pregunta como DESCONOCIDO (hechos) o
// SUPUESTO (decisiones), sin IA.
export async function procesarNoSe(proyectoId: string): Promise<{ mensajeId: string }> {
  const { fase } = await faseEnCurso(proyectoId);
  const pregunta = preguntaPendiente(await listarMensajesFase(proyectoId, fase));
  const mensajeId = await crearRespuesta(proyectoId, fase, CITA_NO_SE, [], "OK");
  await guardarPorFase(proyectoId, mensajeId, datosPorNoSe(pregunta.claves, catalogo));
  return { mensajeId };
}

export type PreguntaGuardada = {
  mensajeId: string;
  pregunta: string;
  claves: string[];
  sugerencias: string[];
  avisos: string[];
  costoMicroUsd: number;
};

export type ResultadoSiguientePregunta =
  | { tipo: "cerrada"; motivo: MotivoCierre }
  | {
      tipo: "pregunta";
      mensajeId: string;
      flujo: AsyncIterable<Partial<SalidaSiguientePregunta>>;
      resultado: Promise<PreguntaGuardada>;
    };

// RN-15 pasos 3 a 5 y RN-16: si la fase cierra, no llama a la IA. Si no,
// Sonnet elige entre las claves permitidas y escribe la pregunta en
// streaming. Al terminar se guarda con sus avisos (RN-04), aunque nadie
// lea el flujo. Si falla, el mensaje queda en ERROR y se puede volver a
// llamar: la respuesta del dueño ya está guardada (RN-23).
export async function siguientePregunta(proyectoId: string): Promise<ResultadoSiguientePregunta> {
  const proyecto = await proyectoOFalla(proyectoId);
  const { fase, guion, mensajes, cobertura } = await cargarFase(proyectoId);
  if (cobertura.cierre.cierra) return { tipo: "cerrada", motivo: cobertura.cierre.motivo };

  const validos = mensajesValidos(mensajes);
  if (validos.at(-1)?.rol !== "USUARIO") {
    throw new Error("Ya hay una pregunta esperando respuesta.");
  }

  const permitidas = cobertura.permitidas as [string, ...string[]];
  const mensajeId = await crearPreguntaGenerando(proyectoId, fase);

  let llamada;
  try {
    llamada = await transmitirEstructurado({
      tarea: "entrevista.siguientePregunta",
      proyectoId,
      versionPrompt: `${promptPregunta.id}@${promptPregunta.version}`,
      esquema: crearEsquemaSiguientePregunta(permitidas),
      marcarCache: true,
      ...promptPregunta.armarPrompt({
        guion,
        catalogo,
        trato: proyecto.tratoEntrevista,
        // Los datos de todo el proyecto: los guiones usan lo dicho en fases anteriores.
        vigentes: Object.values(cobertura.vigentes),
        permitidas,
        conversacion: validos.map((m) => ({ rol: m.rol, texto: m.texto })),
      }),
    });
  } catch (error) {
    // Por ejemplo, el tope bloqueó la llamada antes de empezar.
    await marcarMensajeError(mensajeId);
    throw error;
  }

  const resultado = llamada.resultado.then(
    async (r): Promise<PreguntaGuardada> => {
      const claves = [...new Set(r.valor.claves)];
      const avisos = revisarPregunta(r.valor.pregunta, r.valor.sugerencias, guion.jergaProhibida);
      const pregunta = { texto: r.valor.pregunta, claves, sugerencias: r.valor.sugerencias, avisos };
      await completarPregunta(mensajeId, pregunta, r.consumo.llamadaIaId);
      return {
        mensajeId,
        pregunta: pregunta.texto,
        claves,
        sugerencias: pregunta.sugerencias,
        avisos,
        costoMicroUsd: r.consumo.costoMicroUsd,
      };
    },
    async (error: unknown) => {
      await marcarMensajeError(mensajeId);
      throw error;
    },
  );
  // Si nadie espera el resultado (el navegador se fue), se evita el rechazo suelto.
  resultado.catch((error: unknown) => registrarError(`la pregunta ${mensajeId} quedó en ERROR`, error));

  return { tipo: "pregunta", mensajeId, flujo: llamada.flujo, resultado };
}

// RN-23: vuelve a extraer las respuestas que quedaron SIN_EXTRAER. Si una
// clave ya tiene un dato de una respuesta posterior, ese manda (RN-22).
export async function reprocesarPendientes(
  proyectoId: string,
): Promise<{ reprocesados: number; siguenPendientes: number }> {
  const { mensajes, datos } = await cargarFase(proyectoId);
  const fechaMensaje = new Map(mensajes.map((m) => [m.id, m.creadoEn.getTime()]));
  let reprocesados = 0;
  let siguenPendientes = 0;

  for (const [indice, mensaje] of mensajes.entries()) {
    if (mensaje.rol !== "USUARIO" || mensaje.estadoExtraccion !== "SIN_EXTRAER") continue;
    const pregunta = mensajesValidos(mensajes.slice(0, indice))
      .filter((m) => m.rol === "ASISTENTE")
      .at(-1);
    if (!pregunta) continue;
    const posteriores = new Set(
      datos
        .filter((d) => (fechaMensaje.get(d.mensajeOrigenId) ?? 0) > mensaje.creadoEn.getTime())
        .map((d) => d.clave),
    );
    const ok = await extraerYGuardar(proyectoId, mensaje.id, pregunta, mensaje.texto, posteriores);
    if (ok) reprocesados += 1;
    else siguenPendientes += 1;
  }
  return { reprocesados, siguenPendientes };
}

// Qué espera la entrevista ahora mismo (rebanada 1b, RN-24):
// - RESPUESTA: hay una pregunta lista esperando al dueño;
// - GENERANDO: hay una pregunta en curso (por ejemplo, tras cerrar la pestaña);
// - REINTENTAR: la última respuesta no tiene pregunta válida (RN-23);
// - CERRADA: la fase cerró (RN-16).
export type Espera = "RESPUESTA" | "GENERANDO" | "REINTENTAR" | "CERRADA";

// Límite técnico, no de negocio: una pregunta que lleva más de 2 minutos
// generándose se da por fallida (por ejemplo, si el servidor se reinició).
const MS_MAXIMO_GENERANDO = 2 * 60 * 1000;

function calcularEspera(mensajes: MensajeEntrevista[], cierra: boolean, ahora: Date): Espera {
  if (cierra) return "CERRADA";
  const validos = mensajesValidos(mensajes);
  const ultimo = validos.at(-1);
  if (!ultimo || ultimo.rol === "ASISTENTE") return "RESPUESTA";
  const enCurso = mensajes.some(
    (m) =>
      m.rol === "ASISTENTE" &&
      m.estado === "GENERANDO" &&
      m.creadoEn.getTime() >= ultimo.creadoEn.getTime() &&
      ahora.getTime() - m.creadoEn.getTime() < MS_MAXIMO_GENERANDO,
  );
  return enCurso ? "GENERANDO" : "REINTENTAR";
}

export type PropositoFase = {
  fase: FaseSostac;
  nombreFase: string;
  texto: string;
  estado: EstadoProposito;
};

export type EstadoEntrevista = {
  nombreProyecto: string;
  // RN-25: fase en curso y avance "Fase N de 6".
  fase: FaseSostac;
  nombreFase: string;
  numeroFase: number;
  totalFases: number;
  proposito: { texto: string; estado: EstadoProposito } | null;
  // RN-25: nombre de la fase siguiente si ya se puede continuar.
  continuarCon: string | null;
  completa: boolean;
  // RN-25: propósitos de las fases anteriores, que se corrigen editándolos.
  anteriores: PropositoFase[];
  trato: TratoEntrevista;
  espera: Espera;
  // Respuestas que quedaron SIN_EXTRAER y se pueden reprocesar (RN-23).
  sinExtraer: number;
  mensajes: MensajeEntrevista[];
  vigentes: DatoGuardado[];
  noAplican: string[];
  temas: { id: string; nombreVisible: string; estado: EstadoTema }[];
  cierre: { cierra: boolean; motivo: MotivoCierre | null };
  gastadoMicroUsd: number;
  topeMicroUsd: number;
  // RN-74: aviso desde el 80 % del tope.
  avisoGasto: boolean;
};

function faseDeClave(clave: string): Fase | null {
  return catalogo.find((c) => c.clave === clave)?.fase ?? null;
}

// Foto del estado de la entrevista: la usan la consola y la pantalla.
export async function estadoEntrevista(
  proyectoId: string,
  ahora: Date = new Date(),
): Promise<EstadoEntrevista> {
  const proyecto = await proyectoOFalla(proyectoId);
  const [{ fase, guion, mensajes, cobertura }, gastadoMicroUsd, propositos] = await Promise.all([
    cargarFase(proyectoId),
    sumarCostoProyecto(proyectoId),
    listarPropositos(proyectoId),
  ]);
  const topeMicroUsd = Math.round(obtenerEntorno().TOPE_USD_POR_PROYECTO * 1_000_000);
  const proposito = propositos.find((p) => p.fase === fase) ?? null;
  const estadoProposito = proposito?.estado ?? null;
  const siguiente = siguienteFase(fase);
  const anteriores = fasesSostac.slice(0, numeroFase(fase) - 1).flatMap((f) => {
    const p = propositos.find((x) => x.fase === f);
    return p ? [{ fase: f, nombreFase: nombresFase[f], texto: p.texto, estado: p.estado }] : [];
  });
  return {
    nombreProyecto: proyecto.nombre,
    fase,
    nombreFase: nombresFase[fase],
    numeroFase: numeroFase(fase),
    totalFases: fasesSostac.length,
    proposito: proposito ? { texto: proposito.texto, estado: proposito.estado } : null,
    continuarCon:
      siguiente && puedeContinuar({ fase, estadoProposito }) ? nombresFase[siguiente] : null,
    completa: entrevistaCompleta({ fase, estadoProposito }),
    anteriores,
    trato: proyecto.tratoEntrevista,
    espera: calcularEspera(mensajes, cobertura.cierre.cierra, ahora),
    sinExtraer: mensajes.filter((m) => m.estadoExtraccion === "SIN_EXTRAER").length,
    mensajes: mensajesValidos(mensajes),
    // El panel muestra los datos de la fase en curso y las observaciones.
    vigentes: Object.values(cobertura.vigentes).filter(
      (d) => d.clave === CLAVE_OBSERVACIONES || faseDeClave(d.clave) === fase,
    ),
    noAplican: cobertura.noAplican,
    temas: guion.temas.map((t) => ({
      id: t.id,
      nombreVisible: t.nombreVisible,
      estado: cobertura.temas[t.id] ?? "PENDIENTE",
    })),
    cierre: cobertura.cierre,
    gastadoMicroUsd,
    topeMicroUsd,
    avisoGasto: avisoDeGasto(gastadoMicroUsd, topeMicroUsd),
  };
}

// --- Turno en streaming (rebanada 1b) -------------------------------------------

export type AccionTurno =
  | { tipo: "responder"; texto: string; sugerenciasUsadas: number[] }
  | { tipo: "noSe" }
  | { tipo: "reintentar" };

export type ParcialPregunta = {
  pregunta?: string;
  sugerencias?: (string | undefined)[];
};

// Eventos que viajan al navegador, uno por línea (NDJSON).
export type EventoTurno =
  | { tipo: "anotando" }
  | { tipo: "extraccion"; estado: "OK" | "SIN_EXTRAER" }
  | { tipo: "primerTexto"; ms: number }
  | { tipo: "parcial"; valor: ParcialPregunta }
  | { tipo: "fin"; pregunta: PreguntaGuardada }
  | { tipo: "cerrada"; motivo: MotivoCierre }
  | { tipo: "error"; mensaje: string };

const codificador = new TextEncoder();

function mensajeDe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// Un turno completo (RN-15): guarda la respuesta o el "No sé", extrae y
// transmite la siguiente pregunta. Si el navegador se desconecta, el turno
// sigue hasta guardar la pregunta: así al volver se ve la misma (RN-24).
export function transmitirTurno(proyectoId: string, accion: AccionTurno): ReadableStream<Uint8Array> {
  const inicio = Date.now();
  let cancelado = false;

  return new ReadableStream<Uint8Array>({
    async start(controlador) {
      const enviar = (evento: EventoTurno) => {
        if (!cancelado) controlador.enqueue(codificador.encode(`${JSON.stringify(evento)}\n`));
      };
      try {
        if (accion.tipo === "responder") {
          enviar({ tipo: "anotando" });
          const r = await procesarRespuesta(proyectoId, accion.texto, accion.sugerenciasUsadas);
          enviar({ tipo: "extraccion", estado: r.extraccion });
        } else if (accion.tipo === "noSe") {
          await procesarNoSe(proyectoId);
        }

        const s = await siguientePregunta(proyectoId);
        if (s.tipo === "cerrada") {
          enviar({ tipo: "cerrada", motivo: s.motivo });
          return;
        }
        let primerTextoEnviado = false;
        for await (const parcial of s.flujo) {
          // La puerta sigue consumiendo el stream y la pregunta se guarda igual.
          if (cancelado) break;
          if (!primerTextoEnviado && parcial.pregunta) {
            primerTextoEnviado = true;
            enviar({ tipo: "primerTexto", ms: Date.now() - inicio });
          }
          enviar({
            tipo: "parcial",
            valor: { pregunta: parcial.pregunta, sugerencias: parcial.sugerencias },
          });
        }
        enviar({ tipo: "fin", pregunta: await s.resultado });
      } catch (error) {
        registrarError("el turno falló", error);
        enviar({ tipo: "error", mensaje: mensajeDe(error) });
      } finally {
        if (!cancelado) controlador.close();
      }
    },
    cancel() {
      // El navegador se fue. El turno sigue y se guarda en la base de datos.
      cancelado = true;
    },
  });
}
