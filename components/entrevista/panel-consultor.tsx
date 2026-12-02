import { formatoUsd } from "@/app/laboratorio/formato";
import { reprocesarAccion } from "@/app/acciones/entrevista";
import { ChevronDownIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import { catalogo } from "@/src/config/catalogo";
import { CLAVE_OBSERVACIONES } from "@/src/dominio/entrevista";
import type { DatoGuardado, ValorDato } from "@/src/dominio/tipos";

function textoValor(valor: ValorDato | null): string {
  if (valor === null) return "";
  if (typeof valor === "string") return valor;
  if (Array.isArray(valor)) return valor.join(", ");
  if (valor.max === null) return `${valor.min} o más`;
  return valor.min === valor.max ? `${valor.min}` : `${valor.min} a ${valor.max}`;
}

const descripcion = new Map(catalogo.map((c) => [c.clave, c.descripcion]));

// RN-06: panel del consultor, cerrado por defecto. RN-74: aviso del 80 %.
export function PanelConsultor(p: {
  proyectoId: string;
  vigentes: DatoGuardado[];
  noAplican: string[];
  avisos: string[];
  sinExtraer: number;
  gastadoMicroUsd: number;
  topeMicroUsd: number;
  avisoGasto: boolean;
}) {
  const observaciones = p.vigentes.find((d) => d.clave === CLAVE_OBSERVACIONES);
  const datos = p.vigentes.filter((d) => d.clave !== CLAVE_OBSERVACIONES);

  return (
    <Card className="gap-0 py-0">
      <Collapsible defaultOpen={false}>
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            className="group/panel h-auto w-full justify-between rounded-none px-4 py-3 text-base font-semibold"
          >
            <span className="flex items-center gap-2">
              Panel del consultor
              {p.avisoGasto ? <Badge variant="alerta">Aviso de gasto</Badge> : null}
            </span>
            <ChevronDownIcon
              data-icon="inline-end"
              className="transition-transform group-data-[state=open]/panel:rotate-180 motion-reduce:transition-none"
            />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <Separator />
          <div className="flex flex-col gap-6 px-4 py-4 text-sm">
            <section className="flex flex-col gap-1">
              <h2 className="font-semibold">Costo</h2>
              <p>
                {formatoUsd(p.gastadoMicroUsd)} de {formatoUsd(p.topeMicroUsd)}
              </p>
              {p.avisoGasto ? (
                <p className="text-destructive">El proyecto ya usó el 80 % o más de su tope de gasto.</p>
              ) : null}
            </section>

            <section className="flex flex-col gap-1">
              <h2 className="font-semibold">Avisos de la pregunta actual</h2>
              {p.avisos.length === 0 ? (
                <p className="text-muted-foreground">Sin avisos.</p>
              ) : (
                <ul className="list-disc pl-5">
                  {p.avisos.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              )}
            </section>

            {p.sinExtraer > 0 ? (
              <section className="flex flex-col gap-2">
                <h2 className="font-semibold">Respuestas sin anotar</h2>
                <p>
                  {p.sinExtraer} {p.sinExtraer === 1 ? "respuesta no se pudo anotar" : "respuestas no se pudieron anotar"}.
                </p>
                <form action={reprocesarAccion}>
                  <input type="hidden" name="proyectoId" value={p.proyectoId} />
                  <Button type="submit" variant="outline" size="sm">
                    Reprocesar
                  </Button>
                </form>
              </section>
            ) : null}

            <section className="flex flex-col gap-2">
              <h2 className="font-semibold">Datos</h2>
              {datos.length === 0 ? (
                <p className="text-muted-foreground">Todavía no hay datos.</p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {datos.map((d) => (
                    <li key={d.id} className="flex flex-col gap-0.5">
                      <span className="text-muted-foreground">{descripcion.get(d.clave) ?? d.clave}</span>
                      <span>
                        <strong>{d.estado}</strong>
                        {d.valor !== null ? `: ${textoValor(d.valor)}` : ""}
                        {d.tentativo ? <span className="ml-2 text-estado-pendiente">(con duda)</span> : null}
                      </span>
                      <span className="italic text-muted-foreground">“{d.cita}”</span>
                    </li>
                  ))}
                </ul>
              )}
              {p.noAplican.length > 0 ? (
                <p className="text-muted-foreground">
                  No aplican por la primera respuesta: {p.noAplican.map((c) => descripcion.get(c) ?? c).join("; ")}.
                </p>
              ) : null}
            </section>

            <section className="flex flex-col gap-1">
              <h2 className="font-semibold">Observaciones</h2>
              {observaciones && observaciones.valor !== null ? (
                <p className="whitespace-pre-wrap">{textoValor(observaciones.valor)}</p>
              ) : (
                <p className="text-muted-foreground">Sin observaciones.</p>
              )}
            </section>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
