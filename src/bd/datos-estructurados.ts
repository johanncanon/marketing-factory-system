import "server-only";
import type { DatoGuardado, DatoNuevo, Fase, ValorDato } from "@/src/dominio/tipos";
import { prisma } from "./cliente";
import { Prisma } from "./generado/client";

// RN-22: guarda los datos de un mensaje. Si la clave ya tenía un dato
// vigente, el anterior apunta al nuevo con reemplazadoPorId (historial).
export async function guardarDatos(
  proyectoId: string,
  fase: Fase,
  mensajeOrigenId: string,
  datos: DatoNuevo[],
): Promise<void> {
  if (datos.length === 0) return;
  await prisma.$transaction(async (tx) => {
    for (const dato of datos) {
      const anterior = await tx.datoEstructurado.findFirst({
        where: { proyectoId, fase, clave: dato.clave, reemplazadoPorId: null },
        orderBy: { creadoEn: "desc" },
        select: { id: true },
      });
      const nuevo = await tx.datoEstructurado.create({
        data: {
          proyectoId,
          fase,
          mensajeOrigenId,
          clave: dato.clave,
          estado: dato.estado,
          valor: dato.valor === null ? Prisma.DbNull : dato.valor,
          cita: dato.cita,
          tentativo: dato.tentativo,
        },
        select: { id: true },
      });
      if (anterior) {
        await tx.datoEstructurado.update({
          where: { id: anterior.id },
          data: { reemplazadoPorId: nuevo.id },
        });
      }
    }
  });
}

// Todos los datos de una fase (vigentes e historial), del más viejo al más nuevo.
export async function listarDatosFase(proyectoId: string, fase: Fase): Promise<DatoGuardado[]> {
  return listar({ proyectoId, fase });
}

// Todos los datos del proyecto, de todas las fases (rebanada 3), del más
// viejo al más nuevo.
export async function listarDatosProyecto(proyectoId: string): Promise<DatoGuardado[]> {
  return listar({ proyectoId });
}

async function listar(where: { proyectoId: string; fase?: Fase }): Promise<DatoGuardado[]> {
  const filas = await prisma.datoEstructurado.findMany({ where, orderBy: { creadoEn: "asc" } });
  return filas.map((f) => ({
    id: f.id,
    clave: f.clave,
    estado: f.estado,
    valor: (f.valor ?? null) as ValorDato | null,
    cita: f.cita,
    tentativo: f.tentativo,
    mensajeOrigenId: f.mensajeOrigenId,
    creadoEn: f.creadoEn,
  }));
}
