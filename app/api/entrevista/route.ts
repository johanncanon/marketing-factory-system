import { z } from "zod";
import { transmitirTurno } from "@/src/servicios/entrevista";

// Un turno de la entrevista en streaming (rebanada 1b). Responde NDJSON: un
// evento por línea. Sin lógica propia: valida la entrada y pasa el flujo del
// servicio. No se pasa request.signal: si el navegador se cierra, el turno
// sigue y la pregunta se guarda igual (RN-24).
const esquemaEntrada = z.object({
  proyectoId: z.uuid(),
  accion: z.discriminatedUnion("tipo", [
    z.object({
      tipo: z.literal("responder"),
      // Límites técnicos: una respuesta razonable y hasta 3 sugerencias.
      texto: z.string().trim().min(1).max(5000),
      sugerenciasUsadas: z.array(z.number().int().min(0).max(2)).max(3),
    }),
    z.object({ tipo: z.literal("noSe") }),
    z.object({ tipo: z.literal("reintentar") }),
  ]),
});

export async function POST(request: Request) {
  const entrada = esquemaEntrada.safeParse(await request.json().catch(() => null));
  if (!entrada.success) {
    return Response.json({ error: "Entrada inválida" }, { status: 400 });
  }
  return new Response(transmitirTurno(entrada.data.proyectoId, entrada.data.accion), {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
