import { TriangleAlertIcon } from "lucide-react";
import { partesDelCuerpo, type AvisoExtension } from "@/src/dominio/extension";
import type { Parcial, Pieza } from "@/src/servicios/plan";
import { vistaFormato } from "./formato-pieza";
import { ConCitas, TextoPieza } from "./texto-pieza";

// Vista de una pieza redactada (RN-51), abierta. Rebanada 7: el mensaje a la
// izquierda, en el orden en que lo lee el público (gancho, cuerpo, CTA y
// hashtags), y a la derecha la vista previa de su formato. La idea central va
// en el resumen de la pieza. Acepta contenido parcial mientras llega.
// Rebanada 9 (RN-63): el cuerpo de un blog o una página se ve por secciones,
// con sus títulos, y los campos fuera de rango se marcan con un aviso.

// Títulos de sección del cuerpo, según el formato (RN-51).
function titulosDelCuerpo(formato: Parcial<Pieza>["formato"]): string[] {
  if (formato?.tipo === "BLOG") return (formato.subtitulos ?? []).filter((x): x is string => Boolean(x));
  if (formato?.tipo === "PAGINA") return (formato.secciones ?? []).filter((x): x is string => Boolean(x));
  return [];
}

function Cuerpo(p: { texto: string; titulos: string[] }) {
  if (p.titulos.length === 0) return <TextoPieza texto={p.texto} />;
  return (
    <div className="flex max-w-[65ch] flex-col gap-5">
      {partesDelCuerpo(p.texto, p.titulos).map((parte, i) => (
        <section key={i} className="flex flex-col gap-2">
          {parte.titulo ? <h4 className="text-lg font-semibold text-balance">{parte.titulo}</h4> : null}
          {parte.texto ? <TextoPieza texto={parte.texto} /> : null}
        </section>
      ))}
    </div>
  );
}

// RN-63: avisos de extensión. No bloquean: el consultor decide.
function Avisos(p: { avisos: AvisoExtension[] }) {
  return (
    <div role="note" className="flex flex-col gap-1.5 rounded-lg border border-destructive/40 px-4 py-3">
      <span className="flex items-center gap-2 text-sm font-semibold text-destructive">
        <TriangleAlertIcon aria-hidden className="size-4" />
        Fuera del largo recomendado
      </span>
      <ul className="flex list-disc flex-col gap-0.5 pl-5 text-sm marker:text-muted-foreground">
        {p.avisos.map((a, i) => (
          <li key={i}>{a.mensaje}</li>
        ))}
      </ul>
    </div>
  );
}

// `canal` y `formatoPlan`: la red y el formato del calendario, para que la
// vista previa diga lo mismo que el encabezado de la pieza.
// `avisos`: campos fuera de rango (RN-63); solo los manda la muestra.
export function VistaPieza(p: {
  pieza: Parcial<Pieza>;
  canal?: string;
  formatoPlan?: string;
  avisos?: AvisoExtension[];
}) {
  const { pieza } = p;
  const hashtags = (pieza.hashtags ?? []).filter((h): h is string => Boolean(h));
  const formato = vistaFormato(pieza.formato, { canal: p.canal, formatoPlan: p.formatoPlan });
  const conFormato = formato !== null;

  return (
    <div className={conFormato ? "grid grid-cols-[minmax(0,1fr)_20rem] gap-8" : "flex flex-col"}>
      <div className="flex min-w-0 flex-col gap-4">
        {p.avisos && p.avisos.length > 0 ? <Avisos avisos={p.avisos} /> : null}
        {pieza.gancho ? (
          <p className="text-xl font-semibold text-balance">
            <ConCitas texto={pieza.gancho} />
          </p>
        ) : null}
        {pieza.cuerpo ? <Cuerpo texto={pieza.cuerpo} titulos={titulosDelCuerpo(pieza.formato)} /> : null}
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
