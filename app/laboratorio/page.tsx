import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Message, MessageContent } from "@/components/ai-elements/message";
import { Suggestion, Suggestions } from "@/components/ai-elements/suggestion";
import { laboratorioDisponible, ultimosMensajesLaboratorio } from "@/src/servicios/laboratorio";
import { formatoUsd } from "./formato";
import { Generador } from "./generador";

// Laboratorio de streaming (rebanada 0c). Solo en desarrollo.
export default function Laboratorio() {
  if (!laboratorioDisponible()) notFound();

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-8 p-8">
      <h1 className="text-2xl font-semibold">Laboratorio de streaming</h1>
      <Generador />
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">Mensajes guardados</h2>
        <Suspense fallback={<p className="text-muted-foreground">Cargando…</p>}>
          <MensajesGuardados />
        </Suspense>
      </section>
    </main>
  );
}

async function MensajesGuardados() {
  // Lee la base de datos en cada petición, nunca al compilar.
  await connection();
  const mensajes = await ultimosMensajesLaboratorio();

  if (mensajes.length === 0) {
    return <p className="text-muted-foreground">Todavía no hay mensajes.</p>;
  }

  return (
    <ul className="flex flex-col gap-4">
      {mensajes.map((m) => (
        <li key={m.id} className="rounded border p-4">
          <p className="mb-2 text-xs text-muted-foreground">
            {m.creadoEn.toLocaleString("es")} · {m.estado}
            {m.esfuerzo ? ` · esfuerzo ${m.esfuerzo}` : ""}
            {m.costoMicroUsd !== null ? ` · ${formatoUsd(m.costoMicroUsd)}` : ""}
          </p>
          {m.contenido ? (
            <Message from="assistant">
              <MessageContent>
                <p>{m.contenido.pregunta}</p>
                <Suggestions>
                  {m.contenido.sugerencias.map((s) => (
                    <Suggestion key={s} suggestion={s} />
                  ))}
                </Suggestions>
              </MessageContent>
            </Message>
          ) : (
            <p className="text-muted-foreground">Sin contenido.</p>
          )}
        </li>
      ))}
    </ul>
  );
}
