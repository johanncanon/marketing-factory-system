import "server-only";
import type { Fase } from "@/src/dominio/tipos";
import { prisma } from "./cliente";
import type { Prisma } from "./generado/client";

export type EstadoMensaje = "GENERANDO" | "LISTO" | "ERROR";
export type RolMensaje = "USUARIO" | "ASISTENTE";

export type MensajeGuardado = {
  id: string;
  rol: RolMensaje;
  estado: EstadoMensaje;
  contenido: unknown;
  creadoEn: Date;
  costoMicroUsd: number | null;
  esfuerzo: string | null;
};

export async function crearMensaje(proyectoId: string, rol: RolMensaje): Promise<string> {
  const creado = await prisma.mensaje.create({
    data: { proyectoId, rol, estado: "GENERANDO" },
    select: { id: true },
  });
  return creado.id;
}

// RT-15: guarda el contenido final y enlaza la llamada que lo generó.
export async function completarMensaje(
  id: string,
  contenido: Prisma.InputJsonValue,
  llamadaIaId: string,
): Promise<void> {
  await prisma.mensaje.update({
    where: { id },
    data: { contenido, llamadaIaId, estado: "LISTO" },
  });
}

export async function marcarMensajeError(id: string): Promise<void> {
  await prisma.mensaje.update({ where: { id }, data: { estado: "ERROR" } });
}

// Últimos mensajes del proyecto, del más nuevo al más viejo, con su costo.
export async function listarUltimosMensajes(
  proyectoId: string,
  cantidad: number,
): Promise<MensajeGuardado[]> {
  const filas = await prisma.mensaje.findMany({
    where: { proyectoId },
    orderBy: { creadoEn: "desc" },
    take: cantidad,
    include: { llamadaIa: { select: { costoMicroUsd: true, esfuerzo: true } } },
  });
  return filas.map((f) => ({
    id: f.id,
    rol: f.rol,
    estado: f.estado,
    contenido: f.contenido,
    creadoEn: f.creadoEn,
    costoMicroUsd: f.llamadaIa?.costoMicroUsd ?? null,
    esfuerzo: f.llamadaIa?.esfuerzo ?? null,
  }));
}

// --- Entrevista (rebanada 1a) -------------------------------------------------
// El texto de un mensaje de la entrevista se guarda en `contenido` como { texto }.

export type EstadoExtraccion = "PENDIENTE" | "OK" | "SIN_EXTRAER";

export type MensajeEntrevista = {
  id: string;
  rol: RolMensaje;
  estado: EstadoMensaje;
  fase: Fase;
  texto: string;
  claves: string[];
  sugerencias: string[];
  sugerenciasUsadas: number[];
  avisos: string[];
  estadoExtraccion: EstadoExtraccion | null;
  creadoEn: Date;
};

export type PreguntaLista = {
  texto: string;
  claves: string[];
  sugerencias: string[];
  avisos: string[];
};

function textoDe(contenido: unknown): string {
  if (contenido && typeof contenido === "object" && "texto" in contenido) {
    const { texto } = contenido as { texto: unknown };
    if (typeof texto === "string") return texto;
  }
  return "";
}

// Pregunta escrita sin IA (la primera pregunta fija, RN-14).
export async function crearPreguntaFija(
  proyectoId: string,
  fase: Fase,
  pregunta: Omit<PreguntaLista, "avisos">,
): Promise<string> {
  const creado = await prisma.mensaje.create({
    data: {
      proyectoId,
      fase,
      rol: "ASISTENTE",
      estado: "LISTO",
      contenido: { texto: pregunta.texto },
      claves: pregunta.claves,
      sugerencias: pregunta.sugerencias,
    },
    select: { id: true },
  });
  return creado.id;
}

// Pregunta que se está generando en streaming.
export async function crearPreguntaGenerando(proyectoId: string, fase: Fase): Promise<string> {
  const creado = await prisma.mensaje.create({
    data: { proyectoId, fase, rol: "ASISTENTE", estado: "GENERANDO" },
    select: { id: true },
  });
  return creado.id;
}

export async function completarPregunta(
  id: string,
  pregunta: PreguntaLista,
  llamadaIaId: string,
): Promise<void> {
  await prisma.mensaje.update({
    where: { id },
    data: {
      estado: "LISTO",
      contenido: { texto: pregunta.texto },
      claves: pregunta.claves,
      sugerencias: pregunta.sugerencias,
      avisos: pregunta.avisos,
      llamadaIaId,
    },
  });
}

// Respuesta del dueño. Queda PENDIENTE hasta que se extraigan sus datos.
export async function crearRespuesta(
  proyectoId: string,
  fase: Fase,
  texto: string,
  sugerenciasUsadas: number[],
  estadoExtraccion: EstadoExtraccion,
): Promise<string> {
  const creado = await prisma.mensaje.create({
    data: {
      proyectoId,
      fase,
      rol: "USUARIO",
      estado: "LISTO",
      contenido: { texto },
      sugerenciasUsadas,
      estadoExtraccion,
    },
    select: { id: true },
  });
  return creado.id;
}

export async function marcarExtraccion(id: string, estadoExtraccion: EstadoExtraccion): Promise<void> {
  await prisma.mensaje.update({ where: { id }, data: { estadoExtraccion } });
}

// Mensajes de una fase, del más viejo al más nuevo.
export async function listarMensajesFase(
  proyectoId: string,
  fase: Fase,
): Promise<MensajeEntrevista[]> {
  const filas = await prisma.mensaje.findMany({
    where: { proyectoId, fase },
    orderBy: { creadoEn: "asc" },
  });
  return filas.map((f) => ({
    id: f.id,
    rol: f.rol,
    estado: f.estado,
    fase: f.fase ?? fase,
    texto: textoDe(f.contenido),
    claves: f.claves,
    sugerencias: f.sugerencias,
    sugerenciasUsadas: f.sugerenciasUsadas,
    avisos: f.avisos,
    estadoExtraccion: f.estadoExtraccion,
    creadoEn: f.creadoEn,
  }));
}

// Fases de la entrevista que ya tienen mensajes (rebanada 3, RN-25).
export async function fasesConMensajes(proyectoId: string): Promise<Fase[]> {
  const filas = await prisma.mensaje.findMany({
    where: { proyectoId, fase: { not: null } },
    distinct: ["fase"],
    select: { fase: true },
  });
  return filas.flatMap((f) => (f.fase ? [f.fase] : []));
}
