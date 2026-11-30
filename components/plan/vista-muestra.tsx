import type { FilaCalendario, Muestra, Parcial } from "@/src/servicios/plan";
import { VistaPieza } from "./vista-pieza";

// Vista de la muestra (RN-49): una pieza por combinación de canal y formato,
// con la fila del esqueleto sobre la que se escribió. Acepta contenido
// parcial mientras llega.

export function VistaMuestra(p: { muestra: Parcial<Muestra>; filas: FilaCalendario[] }) {
  const piezas = (p.muestra.piezas ?? []).filter((x) => x !== undefined);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">{piezas.length} piezas, una por canal y formato.</p>
      {piezas.map((pieza, i) => {
        const fila = pieza.fila ? p.filas[pieza.fila - 1] : undefined;
        return (
          <article key={i} className="flex flex-col gap-2 rounded border p-3">
            <h3 className="text-sm font-medium">
              {fila ? `${fila.canal} / ${fila.formato}` : "…"}
              {fila ? (
                <span className="font-normal text-muted-foreground">
                  {" "}
                  · fila {pieza.fila}, semana {fila.semana}, {fila.persona}
                </span>
              ) : null}
            </h3>
            <VistaPieza pieza={pieza} />
          </article>
        );
      })}
    </div>
  );
}
