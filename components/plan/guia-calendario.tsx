import { ArrowRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { etapasRace } from "@/src/config/etapas-race";
import { explicacionGuia, formulas, intencionPorEtapa, intenciones } from "@/src/config/intencion";
import type { EtapaRace, Formula, Intencion } from "@/src/dominio/tipos";
import { EtapaPunto } from "./etiquetas";

// RN-62 y RN-67: cómo leer el calendario, antes de sus tramos. Las intenciones
// van en una matriz Emocional | Racional, como la Content Marketing Matrix de
// donde salen; las fórmulas, como pasos encadenados. Cada una dice en qué
// etapas se permite. Todo sale de src/config/intencion.ts, igual que la hoja
// "Guía del calendario" del Excel.

const etapas = Object.keys(etapasRace) as EtapaRace[];
const mayuscula = (texto: string) => texto.charAt(0).toLocaleUpperCase("es") + texto.slice(1);

function EtapasQueUsan(p: { etapas: EtapaRace[] }) {
  return (
    <p className="flex flex-wrap gap-x-3 gap-y-1">
      <span className="sr-only">Se usa en: </span>
      {p.etapas.map((e) => (
        <EtapaPunto key={e} etapa={e} />
      ))}
    </p>
  );
}

function Encabezado(p: { id: string; explicacion: { titulo: string; texto: string } }) {
  return (
    <div className="flex flex-col gap-0.5">
      <h3 id={p.id} className="font-semibold">
        {p.explicacion.titulo}
      </h3>
      <p className="text-sm text-muted-foreground">{mayuscula(p.explicacion.texto)}.</p>
    </div>
  );
}

// Las intenciones de un lado (emocional o racional), en el orden de la tabla.
const delLado = (lado: "emocional" | "racional") =>
  (Object.keys(intenciones) as Intencion[]).filter((k) => intenciones[k].lado === lado);

function MatrizIntenciones() {
  const columnas = [
    { titulo: "Emocional", claves: delLado("emocional") },
    { titulo: "Racional", claves: delLado("racional") },
  ];
  const filas = Math.max(...columnas.map((c) => c.claves.length));
  return (
    <table className="w-full table-fixed border-separate border-spacing-0 overflow-hidden rounded-lg border bg-card text-sm">
      <thead>
        <tr>
          {columnas.map((c, i) => (
            <th
              key={c.titulo}
              scope="col"
              className={cn("border-b bg-muted/60 px-3 py-2 text-left font-medium text-muted-foreground", i === 0 && "border-r")}
            >
              {c.titulo}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: filas }, (_, fila) => (
          <tr key={fila}>
            {columnas.map((c, i) => {
              const clave = c.claves[fila];
              return (
                <td
                  key={c.titulo}
                  className={cn("px-3 py-3 align-top", i === 0 && "border-r", fila < filas - 1 && "border-b")}
                >
                  {clave ? (
                    <div className="flex flex-col gap-1.5">
                      <p className="font-semibold">{intenciones[clave].nombre}</p>
                      <p className="text-pretty text-muted-foreground">{mayuscula(intenciones[clave].definicion)}.</p>
                      <EtapasQueUsan etapas={etapas.filter((e) => intencionPorEtapa[e].intenciones.includes(clave))} />
                    </div>
                  ) : null}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function PasosFormulas() {
  return (
    <ul className="flex flex-col divide-y rounded-lg border bg-card">
      {(Object.keys(formulas) as Formula[]).map((clave) => {
        const pasos = formulas[clave].pasos.split("→").map((paso) => mayuscula(paso.trim()));
        return (
          <li key={clave} className="grid grid-cols-[3.5rem_1fr] gap-x-3 gap-y-2 px-3 py-3">
            <span className="pt-0.5 font-semibold" translate="no">
              {formulas[clave].nombre}
            </span>
            <ol aria-label={`Pasos de ${formulas[clave].nombre}`} className="flex flex-wrap items-center gap-x-1 gap-y-1.5">
              {pasos.map((paso, i) => (
                <li key={paso} className="flex items-center gap-1">
                  {i > 0 ? <ArrowRightIcon aria-hidden className="size-3.5 text-muted-foreground" /> : null}
                  <span className="rounded-full bg-accent px-2.5 py-0.5 text-sm text-accent-foreground">{paso}</span>
                </li>
              ))}
            </ol>
            <div className="col-start-2">
              <EtapasQueUsan etapas={etapas.filter((e) => intencionPorEtapa[e].formulas.includes(clave))} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function GuiaCalendario() {
  return (
    <section aria-label="Cómo leer el calendario" className="grid gap-6 rounded-lg border bg-muted/40 p-4 lg:grid-cols-2">
      <div aria-labelledby="guia-intencion" role="group" className="flex flex-col gap-3">
        <Encabezado id="guia-intencion" explicacion={explicacionGuia.intencion} />
        <MatrizIntenciones />
      </div>
      <div aria-labelledby="guia-formula" role="group" className="flex flex-col gap-3">
        <Encabezado id="guia-formula" explicacion={explicacionGuia.formula} />
        <PasosFormulas />
      </div>
    </section>
  );
}
