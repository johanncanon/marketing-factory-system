"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { leerEventos } from "@/components/entrevista/chat";
import { Button } from "@/components/ui/button";
// Solo tipos: no se incluye código del servidor en el navegador.
import type { EventoRevision } from "@/src/servicios/chequeo";
import type { EstadoPieza, EventoPlan, Lote, MesVista, Parcial, PiezaVista } from "@/src/servicios/plan";
import { VistaPieza } from "./vista-pieza";

// Piezas redactadas por mes (rebanada 5, RN-50). Cada mes se redacta con su
// botón, en streaming; al terminar, la página se recarga desde la base de
// datos. RN-43: una pieza desactualizada se vuelve a redactar con su mes.
// RN-52 y RN-53: cada mes se revisa con su botón; cada pieza muestra el
// resultado de su último chequeo.

const etiquetasEstado: Record<EstadoPieza, string> = {
  REDACTADA: "Redactada",
  APROBADA: "Aprobada",
  REVISION_HUMANA: "Revisión humana",
  DESACTUALIZADA: "Desactualizada",
};

const coloresEstado: Record<EstadoPieza, string> = {
  REDACTADA: "bg-amber-100 text-amber-900",
  APROBADA: "bg-green-100 text-green-900",
  REVISION_HUMANA: "bg-orange-100 text-orange-900",
  DESACTUALIZADA: "bg-red-100 text-red-900",
};

type PiezaParcial = NonNullable<Parcial<Lote>["piezas"]>[number];

function Chequeo(p: { pieza: NonNullable<PiezaVista["pieza"]> }) {
  const { chequeo, intentosReescritura } = p.pieza;
  if (!chequeo) return null;
  return (
    <div className="flex flex-col gap-1 rounded bg-muted/50 p-2 text-xs">
      <p className="font-medium">
        {chequeo.aprobado ? "Pasó el chequeo" : "No pasó el chequeo"}
        {intentosReescritura > 0 ? " · reescrita una vez" : ""}
      </p>
      {chequeo.problemas.length > 0 ? (
        <ul className="list-disc pl-4">
          {chequeo.problemas.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function FilaPieza(p: { vista: PiezaVista; parcial: PiezaParcial | undefined; enVivo: EstadoPieza | undefined }) {
  const { fila, pieza } = p.vista;
  const contenido = p.parcial ?? pieza?.contenido;
  const estado = p.enVivo ?? pieza?.estado;
  return (
    <article className="flex flex-col gap-2 rounded border p-3">
      <header className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-medium">Fila {p.vista.indiceFila + 1}</span>
        <span className="text-muted-foreground">
          semana {fila.semana} · {fila.etapa} · {fila.persona} · {fila.canal} / {fila.formato}
        </span>
        {p.parcial ? (
          <span className="rounded bg-muted px-2 py-0.5 text-xs">Redactando…</span>
        ) : estado ? (
          <span className={`rounded px-2 py-0.5 text-xs font-medium ${coloresEstado[estado]}`}>
            {etiquetasEstado[estado]}
          </span>
        ) : (
          <span className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">Sin redactar</span>
        )}
      </header>
      <p className="text-sm text-muted-foreground">Tema: {fila.tema}</p>
      {contenido ? <VistaPieza pieza={contenido} origen={p.parcial ? undefined : pieza?.origen} /> : null}
      {pieza && !p.parcial && !p.enVivo ? <Chequeo pieza={pieza} /> : null}
    </article>
  );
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
    <section className="flex flex-col gap-4 rounded border p-4">
      <header className="flex flex-col gap-1">
        <h2 className="text-lg font-medium">Piezas por mes</h2>
        <p className="text-sm text-muted-foreground">
          {p.puedeRedactar
            ? "Cada mes son 4 semanas del plan. Se redactan solo las piezas que faltan o quedaron desactualizadas."
            : "Se redactan cuando el esqueleto y la muestra estén aprobados."}
        </p>
      </header>

      {p.meses.map((m) => {
        const redactadas = m.filas.filter((f) => f.pieza && f.pieza.estado !== "DESACTUALIZADA").length;
        const enCurso = mesEnCurso === m.mes;
        const enRevision = mesEnRevision === m.mes;
        return (
          <details key={m.mes} open={enCurso || enRevision || undefined} className="flex flex-col gap-3">
            <summary className="flex cursor-pointer flex-wrap items-center gap-3">
              <span className="font-medium">Mes {m.mes}</span>
              <span className="text-sm text-muted-foreground">
                {redactadas} de {m.filas.length} piezas vigentes
              </span>
            </summary>
            <div className="mt-3 flex flex-col gap-3">
              {p.puedeRedactar && m.porRedactar > 0 ? (
                <Button className="w-fit" disabled={ocupado} onClick={() => void redactar(m.mes)}>
                  {enCurso ? "Redactando…" : `Redactar mes ${m.mes}`}
                </Button>
              ) : null}
              {p.puedeRedactar && m.porRevisar > 0 ? (
                <Button variant="outline" className="w-fit" disabled={ocupado} onClick={() => void revisar(m.mes)}>
                  {enRevision ? "Revisando…" : `Revisar mes ${m.mes} (${m.porRevisar} piezas)`}
                </Button>
              ) : null}
              {m.filas.map((f) => (
                <FilaPieza
                  key={f.indiceFila}
                  vista={f}
                  parcial={enCurso ? parciales.get(f.indiceFila + 1) : undefined}
                  enVivo={enRevision ? enVivo.get(f.indiceFila + 1) : undefined}
                />
              ))}
            </div>
          </details>
        );
      })}

      {aviso ? <p className="text-sm text-muted-foreground">{aviso}</p> : null}
      {error ? <p className="text-sm text-red-600">Error: {error}</p> : null}
    </section>
  );
}
