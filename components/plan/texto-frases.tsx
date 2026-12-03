import { frasesDeTexto, partesConCitas } from "./bloques-texto";

// Rebanada 8: un texto corto de la voz y tono de marca, frase por frase, con
// espacio entre ellas. La etiqueta corta del inicio ("Ejemplo:") va en
// negrita, lo citado va en itálica con comillas tipográficas y los numerales
// se respetan como lista. `alFinal` se pinta después de la última frase (por
// ejemplo, el ícono de origen).

function ConCitasItalica({ texto }: { texto: string }) {
  return (
    <>
      {partesConCitas(texto).map((parte, i) =>
        parte.cita ? (
          <em key={i} className="text-foreground/90">
            “{parte.texto}”
          </em>
        ) : (
          <span key={i}>{parte.texto}</span>
        ),
      )}
    </>
  );
}

export function TextoFrases({ texto, alFinal }: { texto: string; alFinal?: React.ReactNode }) {
  const frases = frasesDeTexto(texto);
  return (
    <div className="flex flex-col gap-2">
      {frases.map((f, i) => {
        const ultima = i === frases.length - 1;
        if (f.tipo === "lista") {
          return (
            <div key={i} className="flex flex-col gap-1">
              {f.etiqueta ? <p className="font-semibold">{f.etiqueta}:</p> : null}
              <ol className="flex list-decimal flex-col gap-1 pl-5 marker:text-muted-foreground">
                {f.items.map((item, j) => (
                  <li key={j}>
                    <ConCitasItalica texto={item} />
                    {ultima && j === f.items.length - 1 ? alFinal : null}
                  </li>
                ))}
              </ol>
            </div>
          );
        }
        return (
          <p key={i}>
            {f.etiqueta ? <strong className="font-semibold">{f.etiqueta}: </strong> : null}
            <ConCitasItalica texto={f.texto} />
            {ultima ? alFinal : null}
          </p>
        );
      })}
    </div>
  );
}
