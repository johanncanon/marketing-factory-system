import { z } from "zod";
import { transmitirRevision } from "@/src/servicios/chequeo";

// Chequeo y reescritura de un mes de piezas (rebanada 5, RN-52 y RN-53).
// Responde NDJSON, un evento por pieza terminada. No se pasa request.signal:
// si el navegador se cierra, la revisión sigue y cada pieza se guarda igual.
const esquemaEntrada = z.object({
  proyectoId: z.uuid(),
  mes: z.number().int().min(1),
});

export async function POST(request: Request) {
  const entrada = esquemaEntrada.safeParse(await request.json().catch(() => null));
  if (!entrada.success) {
    return Response.json({ error: "Entrada inválida" }, { status: 400 });
  }
  const { proyectoId, mes } = entrada.data;
  return new Response(transmitirRevision(proyectoId, mes), {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
