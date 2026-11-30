"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { aprobarCapaAccion } from "@/app/acciones/plan";
import { leerEventos } from "@/components/entrevista/chat";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
// Solo tipos: no se incluye código del servidor en el navegador.
import type {
  CapaVista,
  Embudo,
  Esqueleto,
  EstadoEntregable,
  EventoPlan,
  Ficha,
  FilaCalendario,
  Muestra,
  Parcial,
  Personas,
} from "@/src/servicios/plan";
import { VistaEmbudo } from "./vista-embudo";
import { VistaEsqueleto } from "./vista-esqueleto";
import { VistaFicha } from "./vista-ficha";
import { VistaMuestra } from "./vista-muestra";
import { VistaPersonas } from "./vista-personas";

const etiquetasEstado: Record<EstadoEntregable, string> = {
  BORRADOR: "Borrador",
  APROBADA: "Aprobada",
  DESACTUALIZADA: "Desactualizada",
};

const coloresEstado: Record<EstadoEntregable, string> = {
  BORRADOR: "bg-amber-100 text-amber-900",
  APROBADA: "bg-green-100 text-green-900",
  DESACTUALIZADA: "bg-red-100 text-red-900",
};

function Vista(p: {
  capa: CapaVista["capa"];
  contenido: unknown;
  fechaInicio: string | null;
  filas: FilaCalendario[];
}) {
  if (!p.contenido) return null;
  switch (p.capa) {
    case "FICHA":
      return <VistaFicha ficha={p.contenido as Parcial<Ficha>} />;
    case "PERSONAS":
      return <VistaPersonas personas={p.contenido as Parcial<Personas>} />;
    case "EMBUDO":
      return <VistaEmbudo embudo={p.contenido as Parcial<Embudo>} />;
    case "ESQUELETO":
      return <VistaEsqueleto esqueleto={p.contenido as Parcial<Esqueleto>} fechaInicio={p.fechaInicio} />;
    case "MUESTRA":
      return <VistaMuestra muestra={p.contenido as Parcial<Muestra>} filas={p.filas} />;
  }
}

// Una capa de la Fase 2 (rebanada 4). RN-41: se genera en streaming; RN-44:
// se aprueba o se regenera con una instrucción opcional; RN-43: muestra si
// quedó desactualizada.
export function Capa(p: {
  proyectoId: string;
  numero: number;
  capa: CapaVista;
  // RN-47: la semana 1 empieza en la fecha de inicio de Acción.
  fechaInicio: string | null;
  // Filas del esqueleto: la muestra dice a qué canal y formato corresponde.
  filas: FilaCalendario[];
}) {
  const router = useRouter();
  const [generando, setGenerando] = useState(false);
  const [parcial, setParcial] = useState<unknown>(null);
  const [instruccion, setInstruccion] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [actualizando, iniciarActualizacion] = useTransition();
  const [aprobando, iniciarAprobacion] = useTransition();
  const { capa } = p;
  const ocupado = generando || actualizando || aprobando;

  async function generar() {
    setError(null);
    setGenerando(true);
    setParcial(null);
    try {
      const respuesta = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proyectoId: p.proyectoId, capa: capa.capa, instruccion: instruccion.trim() || null }),
      });
      if (!respuesta.ok) throw new Error(`El servidor respondió ${respuesta.status}.`);
      await leerEventos<EventoPlan>(respuesta, (evento) => {
        switch (evento.tipo) {
          case "parcial":
            return setParcial(evento.contenido);
          case "fin":
            return setInstruccion("");
          case "error":
            return setError(evento.mensaje);
        }
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
    setGenerando(false);
    // RN-43: regenerar cambia el estado de las capas siguientes.
    iniciarActualizacion(() => router.refresh());
  }

  function aprobar() {
    setError(null);
    iniciarAprobacion(async () => {
      const r = await aprobarCapaAccion({ proyectoId: p.proyectoId, capa: capa.capa });
      if (!r.ok) setError(r.error);
    });
  }

  // Mientras llega (y hasta que la página se recarga), se ve el parcial.
  const contenido = (generando || actualizando) && parcial ? parcial : capa.contenido;

  return (
    <section className="flex flex-col gap-4 rounded border p-4">
      <header className="flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-medium">
          {p.numero}. {capa.nombre}
        </h2>
        {capa.estado ? (
          <span className={`rounded px-2 py-0.5 text-xs font-medium ${coloresEstado[capa.estado]}`}>
            {etiquetasEstado[capa.estado]}
          </span>
        ) : (
          <span className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">Sin generar</span>
        )}
      </header>

      {capa.estado === "DESACTUALIZADA" ? (
        <p className="text-sm text-red-700">
          Esta capa quedó desactualizada: hay que regenerarla antes de aprobarla.
        </p>
      ) : null}

      {generando && !parcial ? <p className="text-muted-foreground">Generando…</p> : null}
      <Vista capa={capa.capa} contenido={contenido} fechaInicio={p.fechaInicio} filas={p.filas} />

      {capa.faltan.length > 0 ? (
        <p className="text-sm text-red-700">
          Faltan datos de la entrevista para generar esta capa: {capa.faltan.join("; ")}.
        </p>
      ) : null}

      {capa.puedeGenerar ? (
        <div className="flex flex-col gap-2">
          <Textarea
            value={instruccion}
            onChange={(e) => setInstruccion(e.currentTarget.value)}
            placeholder="Instrucción (opcional): qué debe cambiar o tener en cuenta la IA."
            disabled={ocupado}
            maxLength={2000}
          />
          <div className="flex gap-2">
            <Button variant={capa.estado ? "outline" : "default"} disabled={ocupado} onClick={() => void generar()}>
              {capa.estado ? "Regenerar" : "Generar"}
            </Button>
            {capa.puedeAprobar ? (
              <Button disabled={ocupado} onClick={aprobar}>
                Aprobar
              </Button>
            ) : null}
          </div>
        </div>
      ) : capa.faltan.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Se genera cuando la capa anterior esté aprobada.
        </p>
      ) : null}

      {capa.instruccion && capa.estado && !generando ? (
        <p className="text-xs text-muted-foreground">Última instrucción: {capa.instruccion}</p>
      ) : null}

      {error ? <p className="text-sm text-red-600">Error: {error}</p> : null}
    </section>
  );
}
