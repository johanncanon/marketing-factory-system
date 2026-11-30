import { z } from "zod";
import { transmitirMes } from "@/src/servicios/piezas";

// Redacción de un mes de piezas en streaming (rebanada 5, RN-50). Responde
// NDJSON, un evento por línea, igual que /api/plan. No se pasa
// request.signal: si el navegador se cierra, el lote se guarda igual.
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
  return new Response(transmitirMes(proyectoId, mes), {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
