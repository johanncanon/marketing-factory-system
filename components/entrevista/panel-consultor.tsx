import { formatoUsd } from "@/app/laboratorio/formato";
import { reprocesarAccion } from "@/app/acciones/entrevista";
import { Button } from "@/components/ui/button";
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
    <details className="rounded border">
      <summary className="cursor-pointer px-4 py-3 text-sm font-medium">
        Panel del consultor
        {p.avisoGasto ? <span className="ml-2 text-red-600">· aviso de gasto</span> : null}
      </summary>
      <div className="flex flex-col gap-6 border-t px-4 py-4 text-sm">
        <section className="flex flex-col gap-1">
          <h2 className="font-medium">Costo</h2>
          <p>
            {formatoUsd(p.gastadoMicroUsd)} de {formatoUsd(p.topeMicroUsd)}
          </p>
          {p.avisoGasto ? (
            <p className="text-red-600">El proyecto ya usó el 80 % o más de su tope de gasto.</p>
          ) : null}
        </section>

        <section className="flex flex-col gap-1">
          <h2 className="font-medium">Avisos de la pregunta actual</h2>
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
            <h2 className="font-medium">Respuestas sin anotar</h2>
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
          <h2 className="font-medium">Datos</h2>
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
                    {d.tentativo ? <span className="ml-2 text-amber-700">(con duda)</span> : null}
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
          <h2 className="font-medium">Observaciones</h2>
          {observaciones && observaciones.valor !== null ? (
            <p className="whitespace-pre-wrap">{textoValor(observaciones.valor)}</p>
          ) : (
            <p className="text-muted-foreground">Sin observaciones.</p>
          )}
        </section>
      </div>
    </details>
  );
}
