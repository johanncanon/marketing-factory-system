"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { aprobarTramoAccion } from "@/app/acciones/plan";
import { leerEventos } from "@/components/entrevista/chat";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { etapasRace } from "@/src/config/etapas-race";
// Solo tipos: no se incluye código del servidor en el navegador.
import type { CapaVista, Esqueleto, EventoPlan, Parcial, TramoVista } from "@/src/servicios/plan";
import { EstadoCapa, EtapaEtiqueta } from "./etiquetas";
import { VistaEsqueleto } from "./vista-esqueleto";

// Rebanada 9c (RN-66): el calendario se genera por tramos. Por ahora, un tramo
// es una etapa completa del embudo: se genera, se aprueba o se regenera por
// separado. Los avisos de dolores (RN-65) no bloquean la aprobación.

// Cuántos avisos de dolores se ven; el resto se cuenta.
const MAX_AVISOS_DOLORES = 10;

function AvisosDolores(p: { avisos: string[] }) {
  const resto = p.avisos.length - MAX_AVISOS_DOLORES;
  return (
    <Alert>
      <AlertTitle>Revisa los dolores antes de aprobar</AlertTitle>
      <AlertDescription>
        <ul className="flex list-disc flex-col gap-0.5 pl-5">
          {p.avisos.slice(0, MAX_AVISOS_DOLORES).map((a, i) => (
            <li key={i}>{a}</li>
          ))}
        </ul>
        {resto > 0 ? <p>Y {resto} más.</p> : null}
      </AlertDescription>
    </Alert>
  );
}

function Tramo(p: { proyectoId: string; tramo: TramoVista; fechaInicio: string | null }) {
  const router = useRouter();
  const [generando, setGenerando] = useState(false);
  const [parcial, setParcial] = useState<Parcial<Esqueleto> | null>(null);
  const [instruccion, setInstruccion] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [actualizando, iniciarActualizacion] = useTransition();
  const [aprobando, iniciarAprobacion] = useTransition();
  const { tramo } = p;
  const ocupado = generando || actualizando || aprobando;
  const nombre = etapasRace[tramo.etapa].nombre;

  async function generar() {
    setError(null);
    setGenerando(true);
    setParcial(null);
    try {
      const respuesta = await fetch("/api/plan/tramo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proyectoId: p.proyectoId, etapa: tramo.etapa, instruccion: instruccion.trim() || null }),
      });
      if (!respuesta.ok) throw new Error(`El servidor respondió ${respuesta.status}.`);
      await leerEventos<EventoPlan>(respuesta, (evento) => {
        switch (evento.tipo) {
          case "parcial":
            return setParcial(evento.contenido as Parcial<Esqueleto>);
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
    // RN-43: regenerar un tramo cambia el estado de sus piezas y de la muestra.
    iniciarActualizacion(() => router.refresh());
  }

  function aprobar() {
    setError(null);
    iniciarAprobacion(async () => {
      const r = await aprobarTramoAccion({ proyectoId: p.proyectoId, etapa: tramo.etapa });
      if (!r.ok) setError(r.error);
    });
  }

  // Mientras llega (y hasta que la página se recarga), se ve el parcial.
  const mostrandoParcial = (generando || actualizando) && parcial !== null;
  const esqueleto: Parcial<Esqueleto> | null = mostrandoParcial ? parcial : tramo.filas.length ? { filas: tramo.filas } : null;

  return (
    <section aria-label={`Tramo de ${nombre}`} className="flex flex-col gap-3 rounded-lg border p-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <EtapaEtiqueta etapa={tramo.etapa} />
          <span className="text-muted-foreground">
            Semanas {tramo.semanaInicio} a {tramo.semanaFin} · {tramo.piezas} piezas
          </span>
        </div>
        <EstadoCapa estado={tramo.estado} />
      </header>

      {tramo.estado === "DESACTUALIZADA" ? (
        <Alert variant="destructive">
          <AlertDescription>Este tramo quedó desactualizado: hay que regenerarlo antes de aprobarlo.</AlertDescription>
        </Alert>
      ) : null}
      {tramo.avisosDolores.length > 0 && !generando ? <AvisosDolores avisos={tramo.avisosDolores} /> : null}
      {generando && !parcial ? (
        <p className="text-muted-foreground" role="status">
          Generando el tramo de {nombre}…
        </p>
      ) : null}
      {esqueleto ? <VistaEsqueleto esqueleto={esqueleto} fechaInicio={p.fechaInicio} /> : null}
      {tramo.instruccion && tramo.estado && !generando ? (
        <p className="text-sm text-muted-foreground">Última instrucción: {tramo.instruccion}</p>
      ) : null}
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>Error: {error}</AlertDescription>
        </Alert>
      ) : null}

      {tramo.puedeGenerar ? (
        <div className="flex flex-col gap-3">
          <Textarea
            value={instruccion}
            onChange={(e) => setInstruccion(e.currentTarget.value)}
            placeholder="Instrucción (opcional): qué debe cambiar o tener en cuenta la IA en este tramo."
            aria-label={`Instrucción para el tramo de ${nombre}`}
            className="bg-card"
            disabled={ocupado}
            maxLength={2000}
          />
          <div className="flex gap-2">
            <Button variant={tramo.estado ? "outline" : "default"} disabled={ocupado} onClick={() => void generar()}>
              {tramo.estado ? `Regenerar ${nombre}` : `Generar ${nombre}`}
            </Button>
            {tramo.puedeAprobar ? (
              <Button disabled={ocupado} onClick={aprobar}>
                Aprobar {nombre}
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}

export function TramosCalendario(p: {
  proyectoId: string;
  numero: number;
  capa: CapaVista;
  tramos: TramoVista[];
  // RN-47: la semana 1 empieza en la fecha de inicio de Acción.
  fechaInicio: string | null;
}) {
  const { capa } = p;
  return (
    <Card id={`capa-${capa.capa}`} className="scroll-mt-6">
      <CardHeader className="border-b">
        <CardTitle className="text-xl font-semibold">
          <h2>
            {p.numero}. {capa.nombre}
          </h2>
        </CardTitle>
        <CardAction>
          <EstadoCapa estado={capa.estado} grande />
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-muted-foreground">
          Cada etapa se genera y se aprueba por separado. Con un tramo aprobado ya se puede hacer la muestra.
        </p>
        {capa.faltan.length > 0 ? (
          <Alert variant="destructive">
            <AlertDescription>Faltan datos de la entrevista para el calendario: {capa.faltan.join("; ")}.</AlertDescription>
          </Alert>
        ) : null}
        {p.tramos.length === 0 && capa.faltan.length === 0 ? (
          <p className="text-muted-foreground">Se genera cuando el embudo esté aprobado.</p>
        ) : null}
        {p.tramos.map((tramo) => (
          <Tramo key={tramo.etapa} proyectoId={p.proyectoId} tramo={tramo} fechaInicio={p.fechaInicio} />
        ))}
      </CardContent>
    </Card>
  );
}
