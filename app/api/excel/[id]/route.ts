import { z } from "zod";
import { ErrorExcel, generarExcel } from "@/src/servicios/excel";
import { obtenerProyecto } from "@/src/servicios/proyectos";

// Descarga del plan en Excel por módulos (rebanada 6, RN-60 a RN-62).
// GET /api/excel/<id>?modulo=CALENDARIO&modulo=PIEZAS&fecha=AAAA-MM-DD
// Esencial va siempre. Una fecha vacía es lo mismo que no darla.
const esquemaEntrada = z.object({
  id: z.uuid(),
  modulos: z.array(z.enum(["CALENDARIO", "PIEZAS"])),
  fecha: z.iso.date().nullable(),
});

const TIPO_XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

// Nombre ASCII para navegadores viejos y el nombre exacto en UTF-8.
function disposicion(nombre: string): string {
  const ascii = nombre.normalize("NFD").replace(/[^\x20-\x7e]/g, "").replace(/["\\]/g, "");
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(nombre)}`;
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const busqueda = new URL(request.url).searchParams;
  const entrada = esquemaEntrada.safeParse({
    id: (await params).id,
    modulos: busqueda.getAll("modulo"),
    fecha: busqueda.get("fecha") || null,
  });
  if (!entrada.success) {
    return Response.json({ error: "Entrada inválida" }, { status: 400 });
  }
  const { id, modulos, fecha } = entrada.data;
  if (!(await obtenerProyecto(id))) {
    return Response.json({ error: "No existe el proyecto" }, { status: 404 });
  }

  try {
    const { nombre, contenido } = await generarExcel(id, { modulos, fecha, hoy: new Date() });
    return new Response(contenido as Uint8Array<ArrayBuffer>, {
      headers: {
        "Content-Type": TIPO_XLSX,
        "Content-Disposition": disposicion(nombre),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (error instanceof ErrorExcel) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    throw error;
  }
}
