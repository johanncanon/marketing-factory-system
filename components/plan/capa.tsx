"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { aprobarCapaAccion } from "@/app/acciones/plan";
import { leerEventos } from "@/components/entrevista/chat";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
// Solo tipos: no se incluye código del servidor en el navegador.
import type {
  CapaVista,
  Embudo,
  Esqueleto,
  EventoPlan,
  Ficha,
  FilaConDia,
  Muestra,
  Parcial,
  Personas,
} from "@/src/servicios/plan";
import { EstadoCapa } from "./etiquetas";
import { VistaEmbudo } from "./vista-embudo";
import { VistaEsqueleto } from "./vista-esqueleto";
import { VistaFicha } from "./vista-ficha";
import { VistaMuestra } from "./vista-muestra";
import { VistaPersonas } from "./vista-personas";

function Vista(p: {
  capa: CapaVista["capa"];
  proyectoId: string;
  avisos: CapaVista["avisos"];
  // RN-44 (excepciones): "qué se busca" del embudo y los bloques de la ficha
  // se editan mientras su capa es borrador.
  puedeEditar: boolean;
  contenido: unknown;
  fechaInicio: string | null;
  filas: FilaConDia[];
  enVivo: boolean;
}) {
  if (!p.contenido) return null;
  switch (p.capa) {
    case "FICHA":
      return (
        <VistaFicha
          ficha={p.contenido as Parcial<Ficha>}
          edicion={p.puedeEditar && !p.enVivo ? { proyectoId: p.proyectoId } : null}
        />
      );
    case "PERSONAS":
      return <VistaPersonas personas={p.contenido as Parcial<Personas>} />;
    case "EMBUDO":
      return (
        <VistaEmbudo
          embudo={p.contenido as Parcial<Embudo>}
          avisos={p.avisos}
          edicion={p.puedeEditar && !p.enVivo ? { proyectoId: p.proyectoId } : null}
        />
      );
    case "ESQUELETO":
      // RN-66: el calendario se ve por tramos (tramos-calendario.tsx).
      return <VistaEsqueleto esqueleto={p.contenido as Parcial<Esqueleto>} fechaInicio={p.fechaInicio} />;
    case "MUESTRA":
      return <VistaMuestra muestra={p.contenido as Parcial<Muestra>} filas={p.filas} enVivo={p.enVivo} />;
  }
}

// Una capa de la Fase 2 (rebanada 4). RN-41: se genera en streaming; RN-44:
// se aprueba o se regenera con una instrucción opcional; RN-43: muestra si
// quedó desactualizada. RN-66: el calendario no usa esta tarjeta, sino
// tramos-calendario.tsx.

export function Capa(p: {
  proyectoId: string;
  numero: number;
  capa: CapaVista;
  // RN-47: la semana 1 empieza en la fecha de inicio de Acción.
  fechaInicio: string | null;
  // RN-66: filas de los tramos aprobados: la muestra dice a qué canal y
  // formato corresponde cada pieza.
  filas: FilaConDia[];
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
  const mostrandoParcial = (generando || actualizando) && Boolean(parcial);
  const contenido = mostrandoParcial ? parcial : capa.contenido;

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
        {capa.estado === "DESACTUALIZADA" ? (
          <Alert variant="destructive">
            <AlertDescription>Esta capa quedó desactualizada: hay que regenerarla antes de aprobarla.</AlertDescription>
          </Alert>
        ) : null}

        {generando && !parcial ? (
          <p className="text-muted-foreground" role="status">
            Generando…
          </p>
        ) : null}
        <Vista
          capa={capa.capa}
          proyectoId={p.proyectoId}
          avisos={capa.avisos}
          puedeEditar={capa.puedeEditar && !ocupado}
          contenido={contenido}
          fechaInicio={p.fechaInicio}
          filas={p.filas}
          // Rebanada 9: un parcial puede llegar incompleto; no se revisa como guardado.
          enVivo={generando || mostrandoParcial}
        />

        {capa.faltan.length > 0 ? (
          <Alert variant="destructive">
            <AlertDescription>
              Faltan datos de la entrevista para generar esta capa: {capa.faltan.join("; ")}.
            </AlertDescription>
          </Alert>
        ) : null}

        {!capa.puedeGenerar && capa.faltan.length === 0 ? (
          <p className="text-muted-foreground">Se genera cuando la capa anterior esté aprobada.</p>
        ) : null}

        {capa.instruccion && capa.estado && !generando ? (
          <p className="text-sm text-muted-foreground">Última instrucción: {capa.instruccion}</p>
        ) : null}

        {error ? (
          <Alert variant="destructive">
            <AlertDescription>Error: {error}</AlertDescription>
          </Alert>
        ) : null}
      </CardContent>

      {capa.puedeGenerar ? (
        <CardFooter className="flex-col items-stretch gap-3">
          <Textarea
            value={instruccion}
            onChange={(e) => setInstruccion(e.currentTarget.value)}
            placeholder="Instrucción (opcional): qué debe cambiar o tener en cuenta la IA."
            aria-label={`Instrucción para ${capa.nombre}`}
            className="bg-card"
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
        </CardFooter>
      ) : null}
    </Card>
  );
}
