"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { leerEventos } from "@/components/entrevista/chat";
import { CalendarDaysIcon, ChevronDownIcon, CircleAlertIcon, ShieldCheckIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
// Solo tipos: no se incluye código del servidor en el navegador.
import type { EventoRevision } from "@/src/servicios/chequeo";
import type { EstadoPieza, EventoPlan, Lote, MesVista, Parcial, PiezaVista } from "@/src/servicios/plan";
import { BriefPieza } from "./brief-pieza";
import { EstadoPiezaEtiqueta, LineaFila } from "./etiquetas";
import { PiezaDesplegable } from "./pieza-desplegable";
import { FilaDato, VistaPieza } from "./vista-pieza";

// Piezas redactadas por mes (rebanada 5, RN-50). Cada mes se redacta con su
// botón, en streaming; al terminar, la página se recarga desde la base de
// datos. RN-43: una pieza desactualizada se vuelve a redactar con su mes.
// RN-52 y RN-53: cada mes se revisa con su botón; cada pieza muestra el
// resultado de su último chequeo. Rebanada B (RN-61): la pieza se ve en los
// grupos del Excel; el brief, el origen, el estado y el chequeo van en el
// desplegable del consultor, y el estado también en la pieza plegada.

// Rebanada 7: cuántas piezas hay en cada estado, para el resumen de cada mes.
const ordenEstados: { estado: EstadoPieza; texto: string; variante: "bien" | "pendiente" | "revisar" | "alerta" }[] = [
  { estado: "APROBADA", texto: "aprobadas", variante: "bien" },
  { estado: "REVISION_HUMANA", texto: "en revisión humana", variante: "revisar" },
  { estado: "REDACTADA", texto: "redactadas", variante: "pendiente" },
  { estado: "DESACTUALIZADA", texto: "desactualizadas", variante: "alerta" },
];

type PiezaParcial = NonNullable<Parcial<Lote>["piezas"]>[number];

// RN-52: el último chequeo, proporcionado: si pasó, una línea; si no, el
// aviso y sus problemas, con un tinte suave solo en esa celda.
function Chequeo(p: { pieza: NonNullable<PiezaVista["pieza"]> }) {
  const { chequeo } = p.pieza;
  if (!chequeo) return null;
  if (chequeo.aprobado) {
    return (
      <FilaDato titulo="Chequeo" densa>
        {/* Ícono en línea, para que la fila se alinee por la línea base. */}
        <p className="font-medium text-estado-bien">
          <ShieldCheckIcon aria-hidden className="mr-1.5 inline size-4 align-[-0.125em]" />
          Pasó el chequeo
        </p>
      </FilaDato>
    );
  }
  return (
    <FilaDato titulo="Chequeo" densa>
      <div className="flex flex-col gap-1 rounded-md bg-estado-revisar-fondo px-3 py-2 text-estado-revisar">
        <p className="font-medium">
          <CircleAlertIcon aria-hidden className="mr-1.5 inline size-4 align-[-0.125em]" />
          No pasó el chequeo
        </p>
        {chequeo.problemas.length > 0 ? (
          <ul className="list-disc pl-5 text-sm">
            {chequeo.problemas.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </FilaDato>
  );
}

// RN-54: los datos del negocio en que se apoya la pieza.
function Respaldo(p: { origen: string[] }) {
  if (p.origen.length === 0) return null;
  return (
    <FilaDato titulo="Se apoya en" densa>
      <span className="flex flex-wrap gap-1.5">
        {p.origen.map((o) => (
          <Badge key={o} variant="outline" translate="no">
            {o}
          </Badge>
        ))}
      </span>
    </FilaDato>
  );
}

// RN-53: el estado de la pieza, con sus reescrituras.
function EstadoRevision(p: { pieza: NonNullable<PiezaVista["pieza"]> }) {
  return (
    <FilaDato titulo="Estado" densa>
      <span className="inline-flex flex-wrap items-center gap-2">
        <EstadoPiezaEtiqueta estado={p.pieza.estado} />
        {p.pieza.intentosReescritura > 0 ? <span className="text-sm text-muted-foreground">Reescrita una vez</span> : null}
      </span>
    </FilaDato>
  );
}

function FilaPieza(p: { vista: PiezaVista; parcial: PiezaParcial | undefined; enVivo: EstadoPieza | undefined }) {
  const { fila, pieza } = p.vista;
  const contenido = p.parcial ?? pieza?.contenido;
  const estado = p.enVivo ?? pieza?.estado;
  const origen = p.parcial ? [] : (pieza?.origen ?? []);
  // Lo guardado se ve cuando no se está redactando ni revisando en vivo.
  const guardada = pieza && !p.parcial && !p.enVivo ? pieza : null;
  return (
    <PiezaDesplegable
      donde={<LineaFila fila={fila} />}
      estado={<EstadoPiezaEtiqueta estado={estado ?? null} enCurso={p.parcial ? "Redactando…" : undefined} />}
      gancho={contenido?.gancho}
      resumen={fila.tema}
      // La pieza que se está redactando se abre sola, para verla llegar.
      forzarAbierta={p.parcial !== undefined}
    >
      {contenido ? (
        <>
          <VistaPieza pieza={contenido} canal={fila.canal} />
          <BriefPieza fila={fila}>
            <Respaldo origen={origen} />
            {guardada ? <EstadoRevision pieza={guardada} /> : null}
            {guardada ? <Chequeo pieza={guardada} /> : null}
          </BriefPieza>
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
