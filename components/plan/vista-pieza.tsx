import type { FormatoPieza, Parcial, Pieza } from "@/src/servicios/plan";

// Vista legible de una pieza redactada (RN-51): la parte común y los campos
// de su tipo de formato. Acepta contenido parcial mientras llega.

function Lista(p: { titulo: string; items?: (string | undefined)[] }) {
  const items = (p.items ?? []).filter((x) => x !== undefined);
  if (items.length === 0) return null;
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground">{p.titulo}</p>
      <ol className="list-decimal pl-5">
        {items.map((x, i) => (
          <li key={i}>{x}</li>
        ))}
      </ol>
    </div>
  );
}

function Campo(p: { titulo: string; valor?: string | number }) {
  if (p.valor === undefined || p.valor === "") return null;
  return (
    <p>
      <span className="text-xs font-medium text-muted-foreground">{p.titulo}: </span>
      {p.valor}
    </p>
  );
}

function CamposFormato(p: { formato: Parcial<FormatoPieza> }) {
  const f = p.formato;
  switch (f.tipo) {
    case "CARRUSEL":
      return <Lista titulo="Diapositivas" items={f.diapositivas} />;
    case "VIDEO":
      return (
        <>
          <Lista titulo="Escenas" items={f.escenas} />
          <Campo titulo="Duración (segundos)" valor={f.duracionSegundos} />
        </>
      );
    case "IMAGEN":
      return <Campo titulo="Texto en la imagen" valor={f.textoEnImagen} />;
    case "CORREO":
      return (
        <>
          <Campo titulo="Asunto" valor={f.asunto} />
          <Campo titulo="Preencabezado" valor={f.preencabezado} />
        </>
      );
    case "BLOG":
      return (
        <>
          <Campo titulo="Título" valor={f.titulo} />
          <Campo titulo="Palabras clave" valor={f.palabrasClave?.join(", ")} />
          <Lista titulo="Subtítulos" items={f.subtitulos} />
        </>
      );
    default:
      return null;
  }
}

export function VistaPieza(p: { pieza: Parcial<Pieza>; origen?: string[] }) {
  const { pieza } = p;
  return (
    <div className="flex flex-col gap-1.5 text-sm">
      {pieza.formato?.tipo ? (
        <span className="w-fit rounded bg-muted px-2 py-0.5 text-xs">{pieza.formato.tipo}</span>
      ) : null}
      <Campo titulo="Idea central" valor={pieza.ideaCentral} />
      {pieza.gancho ? <p className="font-medium">{pieza.gancho}</p> : null}
      {pieza.cuerpo ? <p className="whitespace-pre-line">{pieza.cuerpo}</p> : null}
      {pieza.formato ? <CamposFormato formato={pieza.formato} /> : null}
      <Campo titulo="CTA" valor={pieza.cta} />
      <Campo titulo="Hashtags" valor={pieza.hashtags?.filter((h) => h !== undefined).join(" ")} />
      {p.origen && p.origen.length > 0 ? (
        <p className="text-xs text-muted-foreground">Origen: {p.origen.join(", ")}</p>
      ) : null}
    </div>
  );
}
