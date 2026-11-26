import { notFound } from "next/navigation";
import { z } from "zod";
import { generarEjemplo, laboratorioDisponible } from "@/src/servicios/laboratorio";

const esquemaEntrada = z.object({ esfuerzo: z.enum(["low", "medium", "high"]) });

// Streaming del laboratorio (rebanada 0c). Responde NDJSON: un evento por línea.
// No se pasa request.signal a la IA: si el navegador se cierra, la generación
// sigue y el mensaje se guarda igual (RT-15).
export async function POST(request: Request) {
  if (!laboratorioDisponible()) notFound();

  const entrada = esquemaEntrada.safeParse(await request.json().catch(() => null));
  if (!entrada.success) {
    return Response.json({ error: "Esfuerzo inválido" }, { status: 400 });
  }

  const flujo = await generarEjemplo(entrada.data.esfuerzo);
  return new Response(flujo, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
