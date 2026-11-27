import { z } from "zod";
import { transmitirProposito } from "@/src/servicios/proposito";

// Redacción del propósito refinado en streaming (rebanada 2, RN-17). Responde
// NDJSON: un evento por línea. No se pasa request.signal: si el navegador se
// cierra, la redacción sigue y el borrador se guarda igual.
const esquemaEntrada = z.object({ proyectoId: z.uuid() });

export async function POST(request: Request) {
  const entrada = esquemaEntrada.safeParse(await request.json().catch(() => null));
  if (!entrada.success) {
    return Response.json({ error: "Entrada inválida" }, { status: 400 });
  }
  return new Response(transmitirProposito(entrada.data.proyectoId), {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
