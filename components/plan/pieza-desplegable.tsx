"use client";

import { ChevronRightIcon, UserRoundIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

// Rebanada 7: una pieza empieza cerrada, como una fila de resumen, para
// recorrer un mes como titulares. Se lee en capas:
//   1. dónde y qué: red, tipo de contenido y etapa (`donde`), con el estado;
//   2. el gancho, grande;
//   3. la idea central (o el tema, si aún no se redacta), en gris;
//   4. para quién (`paraQuien`) y una referencia (`referencia`, ej.: "Fila 25").
// Al abrirla se ve completa. Se abre sola mientras se redacta en vivo
// (`forzarAbierta`). Si aún no tiene contenido, no se despliega.

export function PiezaDesplegable(p: {
  donde: ReactNode;
  estado?: ReactNode;
  gancho?: string;
  resumen?: string;
  paraQuien?: string;
  referencia?: string;
  forzarAbierta?: boolean;
  children?: ReactNode;
}) {
  const [abierta, setAbierta] = useState(false);

  const donde = <span className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">{p.donde}</span>;
  // El estado va en su propia columna: siempre arriba a la derecha.
  const estado = p.estado ? <span className="shrink-0">{p.estado}</span> : null;
  const pie =
    p.paraQuien || p.referencia ? (
      <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
        {p.paraQuien ? (
          // Abierta, la persona se lee en el brief: aquí se oculta.
          <span className="inline-flex min-w-0 items-center gap-1.5 group-data-[state=open]/pieza:hidden">
            <UserRoundIcon aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate">{p.paraQuien}</span>
          </span>
        ) : null}
        {p.referencia ? <span className="tabular-nums">{p.referencia}</span> : null}
      </span>
    ) : null;

  if (!p.children) {
    return (
      <article className="flex items-start gap-3 rounded-lg border bg-card p-4">
        <span className="flex min-w-0 flex-1 flex-col gap-2">
          {donde}
          {p.resumen ? <span className="text-muted-foreground">{p.resumen}</span> : null}
          {pie}
        </span>
        {estado}
      </article>
    );
  }

  return (
    <Collapsible open={p.forzarAbierta || abierta} onOpenChange={setAbierta} asChild>
      <article className="rounded-lg border bg-card">
        <CollapsibleTrigger className="group/pieza flex w-full items-start gap-3 rounded-lg p-4 text-left outline-none hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50">
          <ChevronRightIcon
            aria-hidden
            className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]/pieza:rotate-90 motion-reduce:transition-none"
          />
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            {donde}
            <span className="flex flex-col gap-0.5">
              {/* Abierta, el gancho se lee en grande dentro de la pieza. */}
              {p.gancho ? (
                <span className="line-clamp-2 text-lg font-semibold group-data-[state=open]/pieza:hidden">
                  {p.gancho}
                </span>
              ) : null}
              {p.resumen ? (
                <span className="line-clamp-1 text-muted-foreground group-data-[state=open]/pieza:line-clamp-none">
                  {p.resumen}
                </span>
              ) : null}
            </span>
            {pie}
          </span>
          {estado}
        </CollapsibleTrigger>
        <CollapsibleContent className="flex flex-col gap-6 border-t p-5 pl-11">{p.children}</CollapsibleContent>
      </article>
    </Collapsible>
  );
}
