"use client";

import { useState, useTransition } from "react";
import { editarQueSeBuscaAccion } from "@/app/acciones/plan";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { EtapaRace } from "@/src/dominio/tipos";
// Solo tipos: no se incluye código del servidor en el navegador.
import type { Parcial, QueSeBusca as Partes } from "@/src/servicios/plan";

// "Qué se busca" de una etapa del embudo (RN-45): el título propio y las 4
// partes. La función fija de RACE va en la columna Etapa. RN-59: la parte que empieza con
// "Que" lleva un aviso. RN-44 (excepción): en borrador se edita a mano.

type Campo = keyof Partes;

const etiquetas: { campo: Exclude<Campo, "titulo">; titulo: string }[] = [
  { campo: "aQuien", titulo: "A quién" },
  { campo: "piensan", titulo: "Al terminar piensan" },
  { campo: "hacen", titulo: "Al terminar hacen" },
  { campo: "mensajeCentral", titulo: "Mensaje central" },
];

function Aviso() {
  return (
    <span className="mt-0.5 block text-xs font-medium text-destructive">
      Empieza con &quot;Que&quot;: reescríbela directa.
    </span>
  );
}

function Edicion(p: { proyectoId: string; etapa: EtapaRace; partes: Partes; alTerminar: () => void }) {
  const [valores, setValores] = useState<Partes>(p.partes);
  const [error, setError] = useState<string | null>(null);
  const [guardando, iniciarGuardado] = useTransition();
  const campos: { campo: Campo; titulo: string }[] = [{ campo: "titulo", titulo: "Título" }, ...etiquetas];

  function guardar() {
    setError(null);
    iniciarGuardado(async () => {
      const r = await editarQueSeBuscaAccion({ proyectoId: p.proyectoId, etapa: p.etapa, partes: valores });
      if (r.ok) p.alTerminar();
      else setError(r.error);
    });
  }

  return (
    <div className="flex flex-col gap-2">
      {campos.map(({ campo, titulo }) => (
        <label key={campo} className="flex flex-col gap-1 text-sm">
          <span className="font-semibold">{titulo}</span>
          <Textarea
            name={campo}
            value={valores[campo]}
            onChange={(e) => setValores({ ...valores, [campo]: e.target.value })}
            rows={campo === "titulo" ? 1 : 2}
            disabled={guardando}
          />
        </label>
      ))}
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <div className="flex gap-2">
        <Button size="sm" onClick={guardar} disabled={guardando}>
          {guardando ? "Guardando…" : "Guardar"}
        </Button>
        <Button size="sm" variant="ghost" onClick={p.alTerminar} disabled={guardando}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}

export function QueSeBusca(p: {
  etapa?: EtapaRace;
  partes?: Parcial<Partes>;
  // Campos con aviso de tono de guion (RN-59).
  avisos: Campo[];
  // Solo con el embudo en borrador y ya guardado.
  edicion: { proyectoId: string } | null;
}) {
  const [editando, setEditando] = useState(false);
  const q = p.partes ?? {};
  const completo = etiquetas.every(({ campo }) => q[campo]) && q.titulo;

  if (editando && p.edicion && p.etapa && completo) {
    return (
      <Edicion
        proyectoId={p.edicion.proyectoId}
        etapa={p.etapa}
        partes={q as Partes}
        alTerminar={() => setEditando(false)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {q.titulo ? (
        <p className="font-semibold">
          {q.titulo}
          {p.avisos.includes("titulo") ? <Aviso /> : null}
        </p>
      ) : null}
      <dl className="flex flex-col gap-1.5">
        {etiquetas.map(({ campo, titulo }) =>
          q[campo] ? (
            <div key={campo}>
              <dt className="text-xs text-muted-foreground">{titulo}</dt>
              <dd>
                {q[campo]}
                {p.avisos.includes(campo) ? <Aviso /> : null}
              </dd>
            </div>
          ) : null,
        )}
      </dl>
      {p.edicion && completo ? (
        <Button size="sm" variant="outline" className="self-start" onClick={() => setEditando(true)}>
          Editar
        </Button>
      ) : null}
    </div>
  );
}
