"use client";

import { ChevronRightIcon, CircleAlertIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { aprobarTramoAccion } from "@/app/acciones/plan";
import { leerEventos } from "@/components/entrevista/chat";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Textarea } from "@/components/ui/textarea";
import { etapasRace } from "@/src/config/etapas-race";
// Solo tipos: no se incluye código del servidor en el navegador.
import type { CapaVista, Esqueleto, EventoPlan, Parcial, TramoVista } from "@/src/servicios/plan";
import { EstadoCapa, EtapaEtiqueta } from "./etiquetas";
import { GuiaCalendario } from "./guia-calendario";
import { VistaEsqueleto } from "./vista-esqueleto";

// Rebanada 9c (RN-66): el calendario se genera por tramos. Por ahora, un tramo
// es una etapa completa del embudo: se genera, se aprueba o se regenera por
// separado. Los avisos de dolores y de largos (RN-65) no bloquean la
// aprobación. Para que el calendario no alargue la página: cada tramo se pliega
// (al cargar se abre el primero que falta aprobar), sus botones van en la
// cabecera y su tabla es un panel del alto de la pantalla con scroll propio.

// Cuántos avisos se ven; el resto se cuenta.
const MAX_AVISOS = 10;

const avisosEnTexto = (n: number) => `${n} ${n === 1 ? "aviso" : "avisos"}`;

// RN-65: los avisos de dolores y de largos, que no bloquean. Plegados en una
// línea con su número; se abren con un clic.
function AvisosTramo(p: { avisos: string[] }) {
  const [abiertos, setAbiertos] = useState(false);
  const resto = p.avisos.length - MAX_AVISOS;
  return (
    <Collapsible open={abiertos} onOpenChange={setAbiertos} className="rounded-lg border">
      <CollapsibleTrigger className="group/avisos flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm outline-none hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50">
        <CircleAlertIcon aria-hidden className="size-4 shrink-0 text-estado-revisar" />
        <span className="flex-1 font-medium">
          Revisa {p.avisos.length === 1 ? "este aviso" : `estos ${p.avisos.length} avisos`} antes de aprobar
        </span>
        <span className="text-muted-foreground group-data-[state=open]/avisos:hidden">Ver</span>
        <span className="hidden text-muted-foreground group-data-[state=open]/avisos:inline">Ocultar</span>
        <ChevronRightIcon
          aria-hidden
          className="size-4 shrink-0 text-muted-foreground motion-safe:transition-transform group-data-[state=open]/avisos:rotate-90"
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="border-t px-3 py-2 text-sm">
        <ul className="flex list-disc flex-col gap-0.5 pl-5">
          {p.avisos.slice(0, MAX_AVISOS).map((a, i) => (
            <li key={i}>{a}</li>
          ))}
        </ul>
        {resto > 0 ? <p className="mt-1">Y {resto} más.</p> : null}
      </CollapsibleContent>
    </Collapsible>
  );
}

function Tramo(p: { proyectoId: string; tramo: TramoVista; fechaInicio: string | null; abiertoAlCargar: boolean }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(p.abiertoAlCargar);
  // La instrucción para regenerar se abre desde el botón de la cabecera.
  const [editando, setEditando] = useState(false);
  const [generando, setGenerando] = useState(false);
  const [parcial, setParcial] = useState<Parcial<Esqueleto> | null>(null);
  const [instruccion, setInstruccion] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [actualizando, iniciarActualizacion] = useTransition();
  const [aprobando, iniciarAprobacion] = useTransition();
  const { tramo } = p;
  const ocupado = generando || actualizando || aprobando;
  const nombre = etapasRace[tramo.etapa].nombre;
  const generado = tramo.estado !== null;

  async function generar() {
    setError(null);
    setGenerando(true);
    setAbierto(true);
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
            setEditando(false);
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
  // RN-47: guardadas, las filas traen su N° y su día.
  const esqueleto = mostrandoParcial ? parcial : tramo.filas.length ? { filas: tramo.filas } : null;

  const cajaInstruccion = (
    <Textarea
      value={instruccion}
      onChange={(e) => setInstruccion(e.currentTarget.value)}
      placeholder="Instrucción (opcional): qué debe cambiar o tener en cuenta la IA en este tramo…"
      aria-label={`Instrucción para el tramo de ${nombre}`}
      className="bg-card"
      disabled={ocupado}
      maxLength={2000}
    />
  );

  return (
    // Mientras se genera, el tramo queda abierto para ver cómo llegan las filas.
    <Collapsible open={abierto || generando} onOpenChange={setAbierto} asChild>
      <section aria-label={`Tramo de ${nombre}`} className="rounded-lg border">
        <header className="flex flex-wrap items-center gap-x-3 gap-y-2 p-2 pr-3">
          <CollapsibleTrigger className="group/tramo flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 rounded-md p-2 text-left outline-none hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50">
            <ChevronRightIcon
              aria-hidden
              className="size-4 shrink-0 text-muted-foreground motion-safe:transition-transform group-data-[state=open]/tramo:rotate-90"
            />
            <EtapaEtiqueta etapa={tramo.etapa} />
            <span className="text-muted-foreground">
              Semanas {tramo.semanaInicio} a {tramo.semanaFin} · {tramo.piezas} piezas
            </span>
            {tramo.avisos.length > 0 ? <Badge variant="revisar">{avisosEnTexto(tramo.avisos.length)}</Badge> : null}
          </CollapsibleTrigger>
          <div className="flex flex-wrap items-center gap-2">
            <EstadoCapa estado={tramo.estado} />
            {/* Los botones funcionan aunque el tramo esté plegado. */}
            {tramo.puedeGenerar && generado ? (
              <Button
                variant="outline"
                size="sm"
                disabled={ocupado}
                aria-expanded={editando}
                onClick={() => setEditando((v) => !v)}
              >
                Regenerar {nombre}…
              </Button>
            ) : null}
            {tramo.puedeGenerar && tramo.puedeAprobar ? (
              <Button size="sm" disabled={ocupado} onClick={aprobar}>
                Aprobar {nombre}
              </Button>
            ) : null}
          </div>
        </header>

        {/* RN-44: la instrucción para regenerar, justo debajo de la cabecera. */}
        {editando && generado ? (
          <div className="flex flex-col gap-2 border-t bg-muted/30 p-4">
            {cajaInstruccion}
            {tramo.instruccion ? (
              <p className="text-sm text-muted-foreground">Última instrucción: {tramo.instruccion}</p>
            ) : null}
            <div className="flex gap-2">
              <Button disabled={ocupado} onClick={() => void generar()}>
                Regenerar {nombre}
              </Button>
              <Button variant="ghost" disabled={ocupado} onClick={() => setEditando(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        ) : null}
        {error ? (
          <Alert variant="destructive" className="mx-4 mb-3 w-auto">
            <AlertDescription>Error: {error}</AlertDescription>
          </Alert>
        ) : null}

        <CollapsibleContent className="flex flex-col gap-3 border-t p-4">
          {tramo.estado === "DESACTUALIZADA" ? (
            <Alert variant="destructive">
              <AlertDescription>Este tramo quedó desactualizado: hay que regenerarlo antes de aprobarlo.</AlertDescription>
            </Alert>
          ) : null}
          {tramo.avisos.length > 0 && !generando ? <AvisosTramo avisos={tramo.avisos} /> : null}
          {generando && !parcial ? (
            <p className="text-muted-foreground" role="status">
              Generando el tramo de {nombre}…
            </p>
          ) : null}
          {esqueleto ? (
            <VistaEsqueleto esqueleto={esqueleto} fechaInicio={p.fechaInicio} etiqueta={`Calendario de ${nombre}`} />
          ) : null}
          {/* Sin generar no hay tabla: la instrucción y el botón van aquí, arriba. */}
          {!generado && tramo.puedeGenerar ? (
            <div className="flex flex-col gap-3">
              {cajaInstruccion}
              <div>
                <Button disabled={ocupado} onClick={() => void generar()}>
                  Generar {nombre}
                </Button>
              </div>
            </div>
          ) : null}
          {!generado && !tramo.puedeGenerar ? (
            <p className="text-sm text-muted-foreground">Se genera cuando el embudo esté aprobado.</p>
          ) : null}
        </CollapsibleContent>
      </section>
    </Collapsible>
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
  // Al cargar se abre el primer tramo que falta aprobar; si todos lo están, ninguno.
  const primeroPorAprobar = p.tramos.findIndex((t) => t.estado !== "APROBADA");
  return (
    // El calendario usa casi todo el ancho de la pantalla (las demás capas no):
    // sus 11 columnas necesitan aire. Se centra sobre las demás tarjetas.
    <Card id={`capa-${capa.capa}`} className="w-[min(calc(100vw-4rem),96rem)] scroll-mt-6 self-center">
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
        {/* RN-67: qué significan la intención y la fórmula, antes de los tramos. */}
        {p.tramos.length > 0 ? <GuiaCalendario /> : null}
        {p.tramos.map((tramo, i) => (
          <Tramo
            key={tramo.etapa}
            proyectoId={p.proyectoId}
            tramo={tramo}
            fechaInicio={p.fechaInicio}
            abiertoAlCargar={i === primeroPorAprobar}
          />
        ))}
      </CardContent>
    </Card>
  );
}
