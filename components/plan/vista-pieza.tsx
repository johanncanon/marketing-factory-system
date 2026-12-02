import type { Parcial, Pieza } from "@/src/servicios/plan";
import { vistaFormato } from "./formato-pieza";
import { ConCitas, TextoPieza } from "./texto-pieza";

// Vista de una pieza redactada (RN-51), abierta. Rebanada 7: el mensaje a la
// izquierda, en el orden en que lo lee el público (gancho, cuerpo, CTA y
// hashtags), y a la derecha la vista previa de su formato. La idea central va
// en el resumen de la pieza. Acepta contenido parcial mientras llega.

// `canal` y `formatoPlan`: la red y el formato del calendario, para que la
// vista previa diga lo mismo que el encabezado de la pieza.
export function VistaPieza(p: { pieza: Parcial<Pieza>; canal?: string; formatoPlan?: string }) {
  const { pieza } = p;
  const hashtags = (pieza.hashtags ?? []).filter((h): h is string => Boolean(h));
  const formato = vistaFormato(pieza.formato, { canal: p.canal, formatoPlan: p.formatoPlan });
  const conFormato = formato !== null;

  return (
    <div className={conFormato ? "grid grid-cols-[minmax(0,1fr)_20rem] gap-8" : "flex flex-col"}>
      <div className="flex min-w-0 flex-col gap-4">
        {pieza.gancho ? (
          <p className="text-xl font-semibold text-balance">
            <ConCitas texto={pieza.gancho} />
          </p>
        ) : null}
        {pieza.cuerpo ? <TextoPieza texto={pieza.cuerpo} /> : null}
        {pieza.cta ? (
          <div className="flex max-w-[65ch] flex-col gap-0.5 rounded-lg border-l-4 border-primary bg-accent px-4 py-3">
            <span className="text-sm font-semibold text-muted-foreground">Llamado a la acción</span>
            <span className="font-medium">
              <ConCitas texto={pieza.cta} />
            </span>
          </div>
        ) : null}
        {hashtags.length > 0 ? (
          <ul className="flex flex-wrap gap-1.5" aria-label="Hashtags">
            {hashtags.map((h) => (
              <li key={h} className="rounded-full bg-muted px-2.5 py-0.5 text-sm text-muted-foreground">
                {h}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {conFormato ? <div className="min-w-0">{formato}</div> : null}
    </div>
  );
}
