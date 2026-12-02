import type { Parcial, Personas } from "@/src/servicios/plan";

// Vista legible de las buyer personas (RN-57). Acepta contenido parcial.

function Linea({ titulo, elementos }: { titulo: string; elementos?: (string | undefined)[] }) {
  const visibles = (elementos ?? []).filter((e): e is string => Boolean(e));
  if (!visibles.length) return null;
  return (
    <p>
      <span className="font-semibold">{titulo}:</span> {visibles.join(" · ")}
    </p>
  );
}

export function VistaPersonas({ personas }: { personas: Parcial<Personas> }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {(personas.personas ?? []).map((persona, i) => (
        <article key={i} className="flex flex-col gap-2.5 rounded-lg border bg-muted/30 p-4">
          <h3 className="text-lg font-semibold">{persona?.nombre ?? "…"}</h3>
          {persona?.descripcion ? <p>{persona.descripcion}</p> : null}
          <Linea titulo="Necesidades" elementos={persona?.necesidades} />
          <Linea titulo="Dolores" elementos={persona?.dolores} />
          <Linea titulo="Objeciones" elementos={persona?.objeciones} />
          <Linea titulo="Canales" elementos={persona?.canales} />
          {persona?.tono ? (
            <p>
              <span className="font-semibold">Tono:</span> {persona.tono}
            </p>
          ) : null}
        </article>
      ))}
    </div>
  );
}
