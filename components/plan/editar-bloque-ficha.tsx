"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";
import { PencilIcon, PlusIcon, XIcon } from "lucide-react";
import { editarFichaAccion } from "@/app/acciones/plan";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
// Solo tipos: no se incluye código del servidor en el navegador.
import type { BloqueFicha } from "@/src/servicios/plan";

// RN-44 (excepción): un bloque de la ficha en borrador se edita a mano. Cada
// viñeta (o etiqueta) va en su propia caja, para que se vea dónde empieza y
// termina aunque sea larga. El título queda fijo; debajo va la vista normal
// (children) o la edición.

export type EdicionFicha = { proyectoId: string } | null;

export function EditarBloqueFicha(p: {
  titulo: ReactNode;
  nombre: string;
  bloque: BloqueFicha;
  elementos: string[];
  // Las etiquetas (pilares, canales, formatos) se nombran distinto que las viñetas.
  etiquetas?: boolean;
  // RN-44: el bloque acepta *negrita* y _cursiva_.
  formato?: boolean;
  edicion: EdicionFicha;
  children: ReactNode;
}) {
  const [editando, setEditando] = useState(false);
  const [items, setItems] = useState<string[]>([]);
  // La caja que recibe el foco al abrir o al agregar una.
  const [enfocar, setEnfocar] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [guardando, iniciarGuardado] = useTransition();
  // Al cerrar la edición, el foco vuelve al botón «Editar» cuando reaparece.
  const devolverFoco = useRef(false);
  const alMontarEditar = (boton: HTMLButtonElement | null) => {
    if (boton && devolverFoco.current) {
      devolverFoco.current = false;
      boton.focus();
    }
  };
  const unidad = p.etiquetas ? "etiqueta" : "viñeta";

  // Si la edición deja de estar permitida (se regenera o se aprueba la
  // ficha), lo que estaba abierto se descarta: así un texto viejo nunca pisa
  // una ficha nueva.
  const permitido = p.edicion !== null;
  const [permitidoAntes, setPermitidoAntes] = useState(permitido);
  if (permitido !== permitidoAntes) {
    setPermitidoAntes(permitido);
    if (!permitido) setEditando(false);
  }

  function cerrar() {
    devolverFoco.current = true;
    setEditando(false);
  }

  function abrir() {
    setItems(p.elementos.length ? p.elementos : [""]);
    setEnfocar(0);
    setError(null);
    setEditando(true);
  }

  function cambiar(i: number, valor: string) {
    setItems(items.map((it, j) => (j === i ? valor : it)));
  }

  function quitar(i: number) {
    setItems(items.filter((_, j) => j !== i));
  }

  function agregar() {
    setEnfocar(items.length);
    setItems([...items, ""]);
  }

  function guardar() {
    if (!p.edicion) return;
    const { proyectoId } = p.edicion;
    setError(null);
    iniciarGuardado(async () => {
      const r = await editarFichaAccion({ proyectoId, bloque: p.bloque, lineas: items });
      if (r.ok) cerrar();
      else setError(r.error);
    });
  }

  const idError = `error-ficha-${p.bloque}`;
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        {p.titulo}
        {p.edicion && !editando ? (
          <Button ref={alMontarEditar} size="xs" variant="ghost" onClick={abrir} aria-label={`Editar ${p.nombre}`}>
            <PencilIcon data-icon="inline-start" aria-hidden />
            Editar
          </Button>
        ) : null}
      </div>
      {editando && p.edicion ? (
        <div className="flex flex-col gap-2">
          <ol className="flex flex-col gap-1.5">
            {items.map((it, i) => (
              <li key={i} className="flex items-start gap-1">
                <Textarea
                  value={it}
                  onChange={(e) => cambiar(i, e.target.value)}
                  rows={1}
                  className="min-h-0"
                  aria-label={`${p.nombre}: ${unidad} ${i + 1}`}
                  aria-describedby={error ? idError : undefined}
                  aria-invalid={error ? true : undefined}
                  disabled={guardando}
                  autoFocus={i === enfocar}
                />
                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={() => quitar(i)}
                  aria-label={`Quitar ${unidad} ${i + 1} de ${p.nombre}`}
                  disabled={guardando}
                >
                  <XIcon aria-hidden />
                </Button>
              </li>
            ))}
          </ol>
          <Button size="xs" variant="outline" className="self-start" onClick={agregar} disabled={guardando}>
            <PlusIcon data-icon="inline-start" aria-hidden />
            Agregar {unidad}
          </Button>
          {p.formato ? (
            <p className="text-xs text-muted-foreground">
              Formato: <span className="font-mono">*negrita*</span> · <span className="font-mono">_cursiva_</span>
            </p>
          ) : null}
          {error ? (
            <p id={idError} className="text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}
          <div className="flex gap-2">
            <Button size="sm" onClick={guardar} disabled={guardando}>
              {guardando ? "Guardando…" : "Guardar"}
            </Button>
            <Button size="sm" variant="ghost" onClick={cerrar} disabled={guardando}>
              Cancelar
            </Button>
          </div>
        </div>
      ) : (
        p.children
      )}
    </>
  );
}
