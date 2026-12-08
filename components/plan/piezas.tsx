"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { leerEventos } from "@/components/entrevista/chat";
import { CalendarDaysIcon, ChevronDownIcon, CircleAlertIcon, DatabaseIcon, ShieldCheckIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
// Solo tipos: no se incluye código del servidor en el navegador.
import type { EventoRevision } from "@/src/servicios/chequeo";
import type { EstadoPieza, EventoPlan, Lote, MesVista, Parcial, PiezaVista } from "@/src/servicios/plan";
import { BriefPieza } from "./brief-pieza";
import { DondePieza, EstadoPiezaEtiqueta } from "./etiquetas";
import { PiezaDesplegable } from "./pieza-desplegable";
import { VistaPieza } from "./vista-pieza";

// Piezas redactadas por mes (rebanada 5, RN-50). Cada mes se redacta con su
// botón, en streaming; al terminar, la página se recarga desde la base de
// datos. RN-43: una pieza desactualizada se vuelve a redactar con su mes.
// RN-52 y RN-53: cada mes se revisa con su botón; cada pieza muestra el
// resultado de su último chequeo.

// Rebanada 7: cuántas piezas hay en cada estado, para el resumen de cada mes.
const ordenEstados: { estado: EstadoPieza; texto: string; variante: "bien" | "pendiente" | "revisar" | "alerta" }[] = [
  { estado: "APROBADA", texto: "aprobadas", variante: "bien" },
  { estado: "REVISION_HUMANA", texto: "en revisión humana", variante: "revisar" },
  { estado: "REDACTADA", texto: "redactadas", variante: "pendiente" },
  { estado: "DESACTUALIZADA", texto: "desactualizadas", variante: "alerta" },
];

type PiezaParcial = NonNullable<Parcial<Lote>["piezas"]>[number];

function Chequeo(p: { pieza: NonNullable<PiezaVista["pieza"]> }) {
  const { chequeo, intentosReescritura } = p.pieza;
  if (!chequeo) return null;
  return (
    <div
      className={cn(
        "flex flex-col gap-1.5 rounded-lg p-3 text-sm",
        chequeo.aprobado ? "bg-estado-bien-fondo text-estado-bien" : "bg-estado-revisar-fondo text-estado-revisar",
      )}
    >
      <p className="flex items-center gap-2 text-base font-semibold">
        {chequeo.aprobado ? (
          <ShieldCheckIcon aria-hidden className="size-4.5" />
        ) : (
          <CircleAlertIcon aria-hidden className="size-4.5" />
        )}
        {chequeo.aprobado ? "Pasó el chequeo" : "No pasó el chequeo"}
        {intentosReescritura > 0 ? <span className="font-normal"> · reescrita una vez</span> : null}
      </p>
      {chequeo.problemas.length > 0 ? (
        <ul className="list-disc pl-11">
          {chequeo.problemas.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

// RN-54: los datos del negocio en que se apoya la pieza.
function Respaldo(p: { origen: string[] }) {
  if (p.origen.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
        <DatabaseIcon aria-hidden className="size-4" />
        Se apoya en
      </span>
      {p.origen.map((o) => (
        <Badge key={o} variant="outline">
          {o}
        </Badge>
      ))}
    </div>
  );
}

function FilaPieza(p: { vista: PiezaVista; parcial: PiezaParcial | undefined; enVivo: EstadoPieza | undefined }) {
  const { fila, pieza } = p.vista;
  const contenido = p.parcial ?? pieza?.contenido;
  const estado = p.enVivo ?? pieza?.estado;
  const origen = p.parcial ? [] : (pieza?.origen ?? []);
  return (
    <PiezaDesplegable
      donde={<DondePieza fila={fila} tipo={contenido?.formato?.tipo} />}
      estado={<EstadoPiezaEtiqueta estado={estado ?? null} enCurso={p.parcial ? "Redactando…" : undefined} />}
      gancho={contenido?.gancho}
      resumen={contenido?.ideaCentral ?? `Tema: ${fila.tema}`}
      paraQuien={fila.persona}
      referencia={`Fila ${p.vista.indiceFila + 1}`}
      // La pieza que se está redactando se abre sola, para verla llegar.
      forzarAbierta={p.parcial !== undefined}
    >
      {contenido ? (
        <>
          <BriefPieza fila={fila} />
          <VistaPieza pieza={contenido} canal={fila.canal} formatoPlan={fila.formato} />
          {origen.length > 0 || (pieza?.chequeo && !p.parcial && !p.enVivo) ? (
            <footer className="flex flex-col gap-3 border-t pt-4">
              <Respaldo origen={origen} />
              {pieza && !p.parcial && !p.enVivo ? <Chequeo pieza={pieza} /> : null}
            </footer>
          ) : null}
        </>
      ) : null}
    </PiezaDesplegable>
  );
}

// Rebanada 7: las filas de un mes, agrupadas por semana (en el orden en que llegan).
function porSemana(filas: PiezaVista[]): { semana: number; filas: PiezaVista[] }[] {
  const grupos: { semana: number; filas: PiezaVista[] }[] = [];
  for (const f of filas) {
    const ultimo = grupos.at(-1);
    if (ultimo && ultimo.semana === f.fila.semana) ultimo.filas.push(f);
    else grupos.push({ semana: f.fila.semana, filas: [f] });
  }
  return grupos;
}

export function Piezas(p: { proyectoId: string; meses: MesVista[]; puedeRedactar: boolean }) {
  const router = useRouter();
  const [mesEnCurso, setMesEnCurso] = useState<number | null>(null);
  const [parcial, setParcial] = useState<Parcial<Lote> | null>(null);
  const [mesEnRevision, setMesEnRevision] = useState<number | null>(null);
  // Estado de cada pieza revisada, por número de fila, mientras llega.
  const [enVivo, setEnVivo] = useState<Map<number, EstadoPieza>>(new Map());
  const [aviso, setAviso] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actualizando, iniciarActualizacion] = useTransition();
  // Meses abiertos por el consultor; el mes en curso se abre solo.
  const [abiertos, setAbiertos] = useState<Set<number>>(new Set());
  const ocupado = mesEnCurso !== null || mesEnRevision !== null || actualizando;

  if (p.meses.length === 0) return null;

  async function redactar(mes: number) {
    setError(null);
    setMesEnCurso(mes);
    setParcial(null);
    try {
      const respuesta = await fetch("/api/plan/piezas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proyectoId: p.proyectoId, mes }),
      });
      if (!respuesta.ok) throw new Error(`El servidor respondió ${respuesta.status}.`);
      await leerEventos<EventoPlan>(respuesta, (evento) => {
        if (evento.tipo === "parcial") setParcial(evento.contenido as Parcial<Lote>);
        if (evento.tipo === "error") setError(evento.mensaje);
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
    iniciarActualizacion(() => {
      setMesEnCurso(null);
      setParcial(null);
      router.refresh();
    });
  }

  // RN-52 y RN-53: revisa las piezas redactadas del mes.
  async function revisar(mes: number) {
    setError(null);
    setAviso(null);
    setMesEnRevision(mes);
    setEnVivo(new Map());
    try {
      const respuesta = await fetch("/api/plan/revision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proyectoId: p.proyectoId, mes }),
      });
      if (!respuesta.ok) throw new Error(`El servidor respondió ${respuesta.status}.`);
      await leerEventos<EventoRevision>(respuesta, (evento) => {
        switch (evento.tipo) {
          case "pieza":
            return setEnVivo((antes) => new Map(antes).set(evento.fila, evento.estado));
          case "fin":
            return setAviso(
              `Mes ${mes} revisado: ${evento.aprobadas} aprobadas, ${evento.revisionHumana} en revisión humana` +
                (evento.sinRevisar > 0 ? `, ${evento.sinRevisar} sin revisar por un error (vuelve a intentarlo)` : "") +
                ".",
            );
          case "error":
            return setError(evento.mensaje);
        }
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
    iniciarActualizacion(() => {
      setMesEnRevision(null);
      setEnVivo(new Map());
      router.refresh();
    });
  }

  // Lo que va llegando, por número de fila (desde 1).
  const parciales = new Map<number, PiezaParcial>();
  for (const x of parcial?.piezas ?? []) {
    if (x?.fila !== undefined) parciales.set(x.fila, x);
  }

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="text-xl font-semibold">
          <h2>Piezas por mes</h2>
        </CardTitle>
        <CardDescription className="text-base">
          {p.puedeRedactar
            ? "Cada mes son 4 semanas del plan. Se redactan solo las piezas que faltan o quedaron desactualizadas."
            : "Se redactan cuando haya un tramo del calendario y la muestra aprobados."}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-3">
        {p.meses.map((m) => {
          const redactadas = m.filas.filter((f) => f.pieza && f.pieza.estado !== "DESACTUALIZADA").length;
          const enCurso = mesEnCurso === m.mes;
          const enRevision = mesEnRevision === m.mes;
          const abierto = enCurso || enRevision || abiertos.has(m.mes);
          return (
            <Collapsible
              key={m.mes}
              open={abierto}
              onOpenChange={(abrir) =>
                setAbiertos((antes) => {
                  const despues = new Set(antes);
                  if (abrir) despues.add(m.mes);
                  else despues.delete(m.mes);
                  return despues;
                })
              }
              className="rounded-lg border"
            >
              <CollapsibleTrigger className="group/mes flex w-full flex-wrap items-center gap-3 rounded-lg px-4 py-3 text-left outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50">
                <ChevronDownIcon
                  aria-hidden
                  className="size-4 text-muted-foreground transition-transform group-data-[state=open]/mes:rotate-180 motion-reduce:transition-none"
                />
                <span className="text-lg font-semibold">Mes {m.mes}</span>
                <span className="text-muted-foreground">
                  {redactadas} de {m.filas.length} piezas vigentes
                </span>
                <span className="ml-auto flex flex-wrap gap-1.5">
                  {ordenEstados.map(({ estado, texto, variante }) => {
                    const cuantas = m.filas.filter((f) => f.pieza?.estado === estado).length;
                    return cuantas > 0 ? (
                      <Badge key={estado} variant={variante}>
                        {cuantas} {texto}
                      </Badge>
                    ) : null;
                  })}
                </span>
              </CollapsibleTrigger>
              <CollapsibleContent className="flex flex-col gap-3 border-t bg-muted/30 p-4">
                {p.puedeRedactar && (m.porRedactar > 0 || m.porRevisar > 0) ? (
                  <div className="flex flex-wrap gap-2">
                    {m.porRedactar > 0 ? (
                      <Button disabled={ocupado} onClick={() => void redactar(m.mes)}>
                        {enCurso ? "Redactando…" : `Redactar mes ${m.mes}`}
                      </Button>
                    ) : null}
                    {m.porRevisar > 0 ? (
                      <Button variant="outline" disabled={ocupado} onClick={() => void revisar(m.mes)}>
                        {enRevision ? "Revisando…" : `Revisar mes ${m.mes} (${m.porRevisar} piezas)`}
                      </Button>
                    ) : null}
                  </div>
                ) : null}
                {porSemana(m.filas).map((g) => (
                  <section key={g.semana} className="flex flex-col gap-2.5" aria-label={`Semana ${g.semana}`}>
                    <h3 className="flex items-center gap-2 pt-2 text-base">
                      <CalendarDaysIcon aria-hidden className="size-4 text-muted-foreground" />
                      Semana {g.semana}
                      <span className="text-sm font-normal text-muted-foreground">
                        · {g.filas.length} {g.filas.length === 1 ? "pieza" : "piezas"}
                      </span>
                    </h3>
                    {g.filas.map((f) => (
                      <FilaPieza
                        key={f.indiceFila}
                        vista={f}
                        parcial={enCurso ? parciales.get(f.indiceFila + 1) : undefined}
                        enVivo={enRevision ? enVivo.get(f.indiceFila + 1) : undefined}
                      />
                    ))}
                  </section>
                ))}
              </CollapsibleContent>
            </Collapsible>
          );
        })}

        {aviso ? <p className="text-muted-foreground" role="status">{aviso}</p> : null}
        {error ? (
          <Alert variant="destructive">
            <AlertDescription>Error: {error}</AlertDescription>
          </Alert>
        ) : null}
      </CardContent>
    </Card>
  );
}
