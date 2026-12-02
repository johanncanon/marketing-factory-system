import { bloquesDeTexto, partesConCitas, type Bloque } from "./bloques-texto";

// Rebanada 7: el cuerpo de una pieza con su estructura: secciones con su
// subtítulo, listas y frases citadas resaltadas.

// Una línea con las frases entre comillas resaltadas y con comillas tipográficas.
export function ConCitas(p: { texto: string }) {
  return (
    <>
      {partesConCitas(p.texto).map((parte, i) =>
        parte.cita ? (
          <span key={i} className="font-medium">
            “{parte.texto}”
          </span>
        ) : (
          <span key={i}>{parte.texto}</span>
        ),
      )}
    </>
  );
}

function Seccion(p: { bloque: Bloque }) {
  const { bloque } = p;
  return (
    <div className="flex flex-col gap-1">
      {bloque.etiqueta ? <p className="text-sm font-semibold text-foreground">{bloque.etiqueta}</p> : null}
      {bloque.tipo === "parrafo" ? (
        // Tras una etiqueta, el texto empieza en minúscula: se muestra con mayúscula inicial.
        <p className={bloque.etiqueta ? "first-letter:uppercase" : undefined}>
          <ConCitas texto={bloque.texto} />
        </p>
      ) : bloque.ordenada ? (
        <ol className="flex list-decimal flex-col gap-1 pl-5 marker:text-muted-foreground">
          {bloque.items.map((item, i) => (
            <li key={i} className="first-letter:uppercase">
              <ConCitas texto={item} />
            </li>
          ))}
        </ol>
      ) : (
        <ul className="flex list-disc flex-col gap-1 pl-5 marker:text-muted-foreground">
          {bloque.items.map((item, i) => (
            <li key={i} className="first-letter:uppercase">
              <ConCitas texto={item} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function TextoPieza(p: { texto: string }) {
  return (
    <div className="flex max-w-[65ch] flex-col gap-4">
      {bloquesDeTexto(p.texto).map((bloque, i) => (
        <Seccion key={i} bloque={bloque} />
      ))}
    </div>
  );
}
