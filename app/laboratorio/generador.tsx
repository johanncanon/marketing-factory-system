"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Message, MessageContent } from "@/components/ai-elements/message";
import { Suggestion, Suggestions } from "@/components/ai-elements/suggestion";
import { Button } from "@/components/ui/button";
// Solo tipos: no se incluye código del servidor en el navegador.
import type {
  ContenidoLaboratorio,
  Esfuerzo,
  EventoLaboratorio,
  ParcialLaboratorio,
} from "@/src/servicios/laboratorio";
import { formatoUsd } from "./formato";

const esfuerzos: Esfuerzo[] = ["low", "medium", "high"];

type Estado = {
  generando: boolean;
  parcial: ParcialLaboratorio | null;
  final: ContenidoLaboratorio | null;
  msPrimerTexto: number | null;
  costoMicroUsd: number | null;
  error: string | null;
};

const inicial: Estado = {
  generando: false,
  parcial: null,
  final: null,
  msPrimerTexto: null,
  costoMicroUsd: null,
  error: null,
};

// Lee la respuesta NDJSON y entrega cada evento apenas llega su línea.
async function leerEventos(respuesta: Response, alRecibir: (e: EventoLaboratorio) => void) {
  if (!respuesta.body) throw new Error("La respuesta llegó sin cuerpo.");
  const lector = respuesta.body.pipeThrough(new TextDecoderStream()).getReader();
  let pendiente = "";
  for (;;) {
    const { value, done } = await lector.read();
    if (done) break;
    pendiente += value;
    const lineas = pendiente.split("\n");
    pendiente = lineas.pop() ?? "";
    for (const linea of lineas) {
      if (linea.trim()) alRecibir(JSON.parse(linea) as EventoLaboratorio);
    }
  }
}

export function Generador() {
  const router = useRouter();
  const [esfuerzo, setEsfuerzo] = useState<Esfuerzo>("low");
  const [estado, setEstado] = useState<Estado>(inicial);

  async function generar() {
    setEstado({ ...inicial, generando: true });
    try {
      const respuesta = await fetch("/api/laboratorio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ esfuerzo }),
      });
      if (!respuesta.ok) throw new Error(`El servidor respondió ${respuesta.status}.`);
      await leerEventos(respuesta, (evento) => {
        setEstado((anterior) => {
          switch (evento.tipo) {
            case "primerTexto":
              return { ...anterior, msPrimerTexto: evento.ms };
            case "parcial":
              return { ...anterior, parcial: evento.valor };
            case "fin":
              return { ...anterior, final: evento.valor, costoMicroUsd: evento.costoMicroUsd };
            case "error":
              return { ...anterior, error: evento.mensaje };
            default:
              return anterior;
          }
        });
      });
    } catch (error) {
      setEstado((anterior) => ({
        ...anterior,
        error: error instanceof Error ? error.message : String(error),
      }));
    } finally {
      setEstado((anterior) => ({ ...anterior, generando: false }));
      // Recarga la lista de mensajes guardados desde la base de datos.
      router.refresh();
    }
  }

  const pregunta = estado.final?.pregunta ?? estado.parcial?.pregunta;

  return (
    <section className="flex flex-col gap-4 rounded border p-4">
      <div className="flex items-center gap-3">
        <label htmlFor="esfuerzo" className="text-sm">
          Esfuerzo
        </label>
        <select
          id="esfuerzo"
          value={esfuerzo}
          onChange={(e) => setEsfuerzo(e.target.value as Esfuerzo)}
          disabled={estado.generando}
          className="rounded border px-2 py-1 text-sm"
        >
          {esfuerzos.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </select>
        <Button onClick={generar} disabled={estado.generando}>
          {estado.generando ? "Generando…" : "Generar"}
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        Tiempo hasta el primer texto:{" "}
        {estado.msPrimerTexto !== null ? `${estado.msPrimerTexto} ms` : "—"} · Costo:{" "}
        {estado.costoMicroUsd !== null ? formatoUsd(estado.costoMicroUsd) : "—"}
      </p>

      {pregunta ? (
        <Message from="assistant">
          <MessageContent>
            <p>{pregunta}</p>
            {/* Las sugerencias aparecen al completarse; aquí no hacen nada. */}
            {estado.final ? (
              <Suggestions>
                {estado.final.sugerencias.map((s) => (
                  <Suggestion key={s} suggestion={s} />
                ))}
              </Suggestions>
            ) : null}
          </MessageContent>
        </Message>
      ) : estado.generando ? (
        <p className="text-sm text-muted-foreground">Pensando…</p>
      ) : null}

      {estado.error ? <p className="text-sm text-red-600">Error: {estado.error}</p> : null}
    </section>
  );
}
