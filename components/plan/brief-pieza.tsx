"use client";

import { ChevronRightIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { formulas, intenciones, textoIntencion } from "@/src/config/intencion";
import type { FilaCalendario } from "@/src/servicios/plan";
import { FilaDato } from "./vista-pieza";

// Rebanada B (RN-61): el brief del redactor y la revisión de la pieza, solo
// para el consultor, en un desplegable aparte que empieza cerrado. Se ve como
// los grupos de la pieza (una banda y filas de título y valor), con una banda
// gris neutra. Trae lo que no se publica: el dolor, la escena y el objetivo de
// la fila (RN-47), su intención y su fórmula (RN-67) y, debajo (`children`,
// filas FilaDato), el origen, el estado y el chequeo de la pieza.

const mayuscula = (texto: string) => texto.charAt(0).toLocaleUpperCase("es") + texto.slice(1);

// El nombre de la intención o la fórmula y, en la misma línea, su explicación
// en gris.
function ConExplicacion(p: { nombre: string; explicacion: string }) {
  return (
    <p>
      <span className="font-medium">{p.nombre}</span>
      <span className="text-sm text-muted-foreground"> · {p.explicacion}</span>
    </p>
  );
}

export function BriefPieza(p: { fila: FilaCalendario; children?: ReactNode }) {
  const { fila } = p;
  return (
    <Collapsible asChild>
      <section aria-label="Brief y revisión" className="overflow-hidden rounded-lg border">
        <CollapsibleTrigger className="group/brief flex min-h-10 w-full items-center gap-2 bg-muted px-4 py-1.5 text-left text-sm font-semibold outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset">
          <ChevronRightIcon
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]/brief:rotate-90 motion-reduce:transition-none"
          />
          Brief y revisión
          <span className="font-normal text-muted-foreground">(solo para el consultor)</span>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <dl className="divide-y border-t font-light">
            <FilaDato titulo="Dolor" densa>{fila.dolor}</FilaDato>
            <FilaDato titulo="Escena" densa>{fila.escena}</FilaDato>
            <FilaDato titulo="Objetivo" densa>{fila.objetivo}</FilaDato>
            <FilaDato titulo="Intención" densa>
              <ConExplicacion nombre={intenciones[fila.intencion].nombre} explicacion={textoIntencion(fila.intencion)} />
            </FilaDato>
            <FilaDato titulo="Fórmula" densa>
              <ConExplicacion
                nombre={formulas[fila.formula].nombre}
                explicacion={`${mayuscula(formulas[fila.formula].pasos)}.`}
              />
            </FilaDato>
            {p.children}
          </dl>
        </CollapsibleContent>
      </section>
    </Collapsible>
  );
}
