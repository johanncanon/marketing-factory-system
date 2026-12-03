import { esSinDato } from "@/src/dominio/piezas";
import type { Parcial, Personas } from "@/src/servicios/plan";

// Vista legible de las buyer personas (RN-57 y RN-58): cada una es un grupo
// de compradores con su decisión de compra. Lo que la ficha no respalda
// ("sin dato") se ve atenuado. Acepta contenido parcial.

function Linea({ titulo, elementos }: { titulo: string; elementos?: (string | undefined)[] }) {
  const visibles = (elementos ?? []).filter((e): e is string => Boolean(e));
  if (!visibles.length) return null;
  const sinDato = visibles.every(esSinDato);
  return (
    <p>
      <span className="font-semibold">{titulo}:</span>{" "}
      <span className={sinDato ? "text-muted-foreground italic" : undefined}>{visibles.join(" · ")}</span>
    </p>
  );
}

export function VistaPersonas({ personas }: { personas: Parcial<Personas> }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {(personas.personas ?? []).map((persona, i) => (
        <article key={i} className="flex flex-col gap-2.5 rounded-lg border bg-muted/30 p-4">
          <h3 className="text-lg font-semibold">{persona?.nombre ?? "…"}</h3>
          {persona?.perfil ? <p>{persona.perfil}</p> : null}
          <Linea titulo="Qué los hace buscar ahora" elementos={persona?.disparador ? [persona.disparador] : []} />
          <Linea titulo="Necesidades" elementos={persona?.necesidades} />
          <Linea titulo="Dolores" elementos={persona?.dolores} />
          <Linea titulo="Objeciones" elementos={persona?.objeciones} />
          <Linea titulo="Cómo comparan y eligen" elementos={persona?.criteriosDecision} />
          <Linea titulo="Canales" elementos={persona?.canales} />
          <Linea titulo="Tono" elementos={persona?.tono ? [persona.tono] : []} />
        </article>
      ))}
    </div>
  );
}
