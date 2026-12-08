import { z } from "zod";
import { esquemaEtapaRace } from "@/src/dominio/tipos";
import { transmitirTramo } from "@/src/servicios/plan";

// Generación de un tramo del calendario en streaming (rebanada 9c, RN-66).
// Responde NDJSON, igual que /api/plan. No se pasa request.signal: si el
// navegador se cierra, la generación sigue y el tramo se guarda igual.
const esquemaEntrada = z.object({
  proyectoId: z.uuid(),
  etapa: esquemaEtapaRace,
  // RN-44: instrucción opcional. Límite técnico: 2000 caracteres.
  instruccion: z.string().max(2000).nullable().optional(),
});

export async function POST(request: Request) {
  const entrada = esquemaEntrada.safeParse(await request.json().catch(() => null));
  if (!entrada.success) {
    return Response.json({ error: "Entrada inválida" }, { status: 400 });
  }
  const { proyectoId, etapa, instruccion } = entrada.data;
  return new Response(transmitirTramo(proyectoId, etapa, instruccion ?? null), {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
