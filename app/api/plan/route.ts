import { z } from "zod";
import { capasPlan } from "@/src/dominio/plan";
import { transmitirCapa } from "@/src/servicios/plan";

// Generación de una capa de la Fase 2 en streaming (rebanada 4, RN-41 a
// RN-44). Responde NDJSON: un evento por línea. No se pasa request.signal:
// si el navegador se cierra, la generación sigue y la capa se guarda igual.
const esquemaEntrada = z.object({
  proyectoId: z.uuid(),
  capa: z.enum(capasPlan),
  // RN-44: instrucción opcional. Límite técnico: 2000 caracteres.
  instruccion: z.string().max(2000).nullable().optional(),
});

export async function POST(request: Request) {
  const entrada = esquemaEntrada.safeParse(await request.json().catch(() => null));
  if (!entrada.success) {
    return Response.json({ error: "Entrada inválida" }, { status: 400 });
  }
  const { proyectoId, capa, instruccion } = entrada.data;
  return new Response(transmitirCapa(proyectoId, capa, instruccion ?? null), {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
