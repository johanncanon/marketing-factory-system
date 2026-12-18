"use client";

import { ArrowRightIcon, CheckIcon, CopyIcon, TriangleAlertIcon } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { lineasDelCuerpo, type AvisoExtension } from "@/src/dominio/extension";
import { camposPieza, gruposPieza, textoPublicacion, type CampoPieza, type IdGrupoPieza } from "@/src/dominio/piezas";
import type { Parcial, Pieza } from "@/src/servicios/plan";
import { formaDelTexto, type BloqueForma } from "./bloques-texto";
import { RedSocial } from "./red-social";

// Vista de una pieza redactada (RN-51), abierta. Rebanada B (RN-61): los mismos
// grupos, campos y orden que las hojas Piezas y Muestra del Excel (salen de
// src/dominio/piezas.ts), cada grupo con su color del Excel
// (src/config/grupos-pieza.ts) en su etiqueta. Cada grupo es su título y, en
// dos columnas, su contenido (como se publica o como la imagen) y, al margen,
// un botón por parte con su nombre, que copia el texto tal cual se pega.
// "Texto para publicar" copia además la publicación completa. Solo se ven los
// campos con texto y los grupos con algún campo. Acepta contenido parcial
// mientras llega. RN-63: los campos fuera de rango se marcan con un aviso
// (solo la muestra).

// Clases literales para que Tailwind las genere (mismos colores que el Excel).
const fondoGrupo: Record<IdGrupoPieza, string> = {
  PUBLICAR: "bg-grupo-publicar-fondo",
  DISENIO: "bg-grupo-disenio-fondo",
  WEB: "bg-grupo-web-fondo",
};

// Títulos de sección del cuerpo, según el formato (RN-51).
function titulosDelCuerpo(formato: Parcial<Pieza>["formato"]): string[] {
  if (formato?.tipo === "BLOG") return (formato.subtitulos ?? []).filter((x): x is string => Boolean(x));
  if (formato?.tipo === "PAGINA") return (formato.secciones ?? []).filter((x): x is string => Boolean(x));
  return [];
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

// Copia el texto tal cual, igual que su celda del Excel. El botón muestra el
// nombre de lo que copia (`etiqueta`); `nombre` agrega, solo para lectores de
// pantalla, el verbo ("Copiar gancho"). El aviso de copiado se anuncia aparte,
// sin tapar el texto del botón.
function BotonCopiar(p: { texto: string; etiqueta?: string; nombre?: string; anuncio: string; destacado?: boolean }) {
  const [copiado, setCopiado] = useState(false);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    },
    [],
  );
  async function copiar() {
    try {
      await navigator.clipboard.writeText(p.texto);
      setCopiado(true);
      if (temporizador.current) clearTimeout(temporizador.current);
      temporizador.current = setTimeout(() => setCopiado(false), 1500);
    } catch {
      // Sin permiso para el portapapeles: el texto se puede seleccionar a mano.
    }
  }
  return (
    <>
      <Button
        variant={p.destacado ? "outline" : "ghost"}
        size="sm"
        onClick={() => void copiar()}
        // Los de cada campo van en gris para no competir con el texto; se
        // oscurecen al pasar el mouse o con el foco.
        className={cn(
          "shrink-0",
          !p.destacado && "text-muted-foreground hover:text-foreground focus-visible:text-foreground",
          copiado && "text-estado-bien hover:text-estado-bien",
        )}
      >
        {copiado ? <CheckIcon aria-hidden data-icon="inline-start" /> : <CopyIcon aria-hidden data-icon="inline-start" />}
        {copiado ? (
          "Copiado"
        ) : (
          <span>
            {p.nombre ? <span className="sr-only">{p.nombre} </span> : null}
            {p.etiqueta ?? "Copiar"}
          </span>
        )}
      </Button>
      <span className="sr-only" aria-live="polite">
        {copiado ? p.anuncio : ""}
      </span>
    </>
  );
}

// Una lista con sus marcadores tal cual ("1.", "-") en una columna propia,
// alineados a la derecha, y el texto con sangría colgante.
function ListaForma(p: { bloque: Extract<BloqueForma, { tipo: "lista" }> }) {
  const Lista = p.bloque.ordenada ? "ol" : "ul";
  const ancho = Math.max(...p.bloque.items.map((i) => i.marcador.length));
  return (
    <Lista role="list" className="flex list-none flex-col gap-1">
      {p.bloque.items.map((item, i) => (
        <li key={i} className="grid gap-x-2" style={{ gridTemplateColumns: `${ancho}ch minmax(0,1fr)` }}>
          <span className="text-right font-medium text-primary tabular-nums">{item.marcador}</span>
          <span className="whitespace-pre-wrap">{[item.texto, ...item.continuacion].join("\n")}</span>
        </li>
      ))}
    </Lista>
  );
}

// Un texto con forma (párrafos, entrada de lista, listas y títulos de blog o
// página), sin cambiar ni un carácter: Copiar pega el texto tal cual.
function TextoConForma(p: { texto: string; titulos: string[] }) {
  return (
    // Interlineado de 1,6: más aire para leer textos largos.
    <div className="flex flex-col gap-3 leading-[1.6] font-light">
      {formaDelTexto(lineasDelCuerpo(p.texto, p.titulos)).map((bloque, i) => {
        switch (bloque.tipo) {
          case "titulo":
            return (
              <p key={i} className="font-semibold">
                {bloque.texto}
              </p>
            );
          case "parrafo":
            return (
              // La entrada de una lista va pegada a ella (12 px − 8 px).
              <p key={i} className={cn("whitespace-pre-wrap", bloque.entrada && "-mb-2 font-medium")}>
                {bloque.lineas.join("\n")}
              </p>
            );
          case "lista":
            return <ListaForma key={i} bloque={bloque} />;
        }
      })}
    </div>
  );
}

// El texto de un campo, con el peso de su papel: el gancho y los titulares
// pesan más; el CTA y los hashtags van en el verde de la marca; el resto con
// su forma (párrafos y listas).
function TextoCampo(p: { campo: CampoPieza; texto: string; titulos: string[] }) {
  switch (p.campo) {
    case "gancho":
      // La primera línea del post: la más visible. Sin equilibrar líneas: corre
      // como en la red.
      return <p className="text-xl font-semibold whitespace-pre-wrap">{p.texto}</p>;
    case "titular":
    case "tituloAsunto":
      return <p className="text-xl font-semibold text-balance whitespace-pre-wrap">{p.texto}</p>;
    case "cta":
      return (
        // Sangría colgante: si el CTA ocupa dos líneas, la segunda empieza
        // bajo el texto y no bajo la flecha (16 px de flecha + 6 px de margen).
        <p className="pl-[1.375rem] -indent-[1.375rem] font-medium whitespace-pre-wrap text-primary">
          {/* La flecha es decorativa: no es parte del texto que se copia. */}
          <ArrowRightIcon aria-hidden className="mr-1.5 inline size-4 align-[-0.125em]" />
          {p.texto}
        </p>
      );
    case "hashtags":
      return <p className="font-medium text-primary [word-spacing:0.3em]">{p.texto}</p>;
    case "cuerpo":
      return <TextoConForma texto={p.texto} titulos={p.titulos} />;
    default:
      return <TextoConForma texto={p.texto} titulos={[]} />;
  }
}

// Una fila de título y valor, con una acción opcional al lado (Copiar). La usan
// el brief y la revisión de la pieza: título en una columna de 8 rem y valor
// alineados por la primera línea. Con acción, el valor llega hasta 65
// caracteres de ancho y la acción va pegada; sin ella, usa todo el ancho.
// `densa`: menos relleno, para datos secundarios. Va dentro de una lista de
// definición (dl).
export function FilaDato(p: { titulo: string; children: ReactNode; accion?: ReactNode; densa?: boolean }) {
  return (
    <div
      className={cn(
        "grid items-baseline gap-x-4 px-4",
        p.accion ? "grid-cols-[8rem_minmax(0,65ch)_auto]" : "grid-cols-[8rem_minmax(0,1fr)]",
        p.densa ? "py-2" : "py-3",
      )}
    >
      <dt className="text-sm font-medium text-muted-foreground">{p.titulo}</dt>
      <dd className="min-w-0 break-words">{p.children}</dd>
      {p.accion ? <dd className="-my-1">{p.accion}</dd> : null}
    </div>
  );
}

// --- Los grupos de la pieza (rebanada B) -------------------------------------------

// Una parte de un grupo: su contenido y, al margen, sus botones (cada uno con
// el nombre de lo que copia).
type Parte = { clave: string; contenido: ReactNode; accion?: ReactNode; arriba?: boolean };

// Las partes de un grupo en dos columnas: el contenido, hasta 65 caracteres de
// ancho, y los botones al margen derecho, a la altura de su parte. Con
// `tarjeta`, una hoja blanca ocupa toda la columna del contenido (es el ::before
// de la lista, en la columna 1 de todas las filas) y las partes se leen
// seguidas, sin líneas, como se publican; `cabecera` va arriba, dentro de ella.
function Partes(p: { partes: Parte[]; tarjeta?: boolean; cabecera?: ReactNode }) {
  const desde = p.cabecera ? 2 : 1;
  return (
    <div
      // Los botones caen en la misma columna con tarjeta y sin ella: la tarjeta
      // suma 1,25 rem a cada lado del texto (relleno a la izquierda y parte del
      // espacio entre columnas a la derecha); sin ella, la columna del contenido
      // es 1,25 rem más ancha. La de los botones tiene un ancho mínimo fijo.
      className={cn(
        "grid items-baseline gap-x-8 gap-y-4",
        p.tarjeta
          ? "grid-cols-[minmax(0,65ch)_minmax(8rem,auto)] py-4 pl-5 before:col-start-1 before:row-span-full before:row-start-1 before:-mx-5 before:-my-4 before:self-stretch before:rounded-lg before:border before:border-border before:bg-card before:shadow-xs before:content-['']"
          : "grid-cols-[minmax(0,calc(65ch+1.25rem))_minmax(8rem,auto)]",
      )}
      style={{ gridTemplateRows: `repeat(${p.partes.length + desde - 1}, auto)` }}
    >
      {p.cabecera ? (
        <div className="col-start-1 -mb-1" style={{ gridRow: 1 }}>
          {p.cabecera}
        </div>
      ) : null}
      {p.partes.map((parte, i) => (
        <div key={parte.clave} className="contents">
          <div className="col-start-1 min-w-0 break-words" style={{ gridRow: i + desde }}>
            {parte.contenido}
          </div>
          {parte.accion ? (
            <div
              // `arriba`: junto al borde superior de un contenido alto (el lienzo), no a
              // media altura.
              className={cn("col-start-2 flex flex-col items-start", parte.arriba ? "self-start" : "-my-1")}
              style={{ gridRow: i + desde }}
            >
              {parte.accion}
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

// Un grupo de la pieza: su título en una etiqueta del color del Excel (y una
// acción a la derecha) y, debajo, sus partes. Sin caja propia: la caja es la
// publicación o la imagen.
function GrupoPieza(p: { titulo: string; fondo: string; accion?: ReactNode; children: ReactNode }) {
  return (
    <section aria-label={p.titulo} className="flex flex-col gap-3">
      <header className="flex min-h-8 flex-wrap items-center justify-between gap-3">
        <h4 className={cn("rounded-md px-2 py-0.5 text-sm font-semibold text-balance", p.fondo)}>{p.titulo}</h4>
        {p.accion}
      </header>
      {p.children}
    </section>
  );
}

// "Para el diseño" de una imagen: el titular y el apoyo como irán sobre ella,
// en un lienzo cuadrado de 18 rem. Al lado (o debajo, si no cabe), la
// descripción visual para la herramienta.
function Lienzo(p: { titular: string; apoyo: string; descripcion: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start gap-x-8 gap-y-4">
      {p.titular || p.apoyo ? (
        <div className="flex aspect-square w-full max-w-[18rem] flex-col items-center justify-center gap-3 rounded-lg border bg-card p-8 text-center shadow-xs">
          {p.titular ? <p className="text-2xl font-semibold text-balance break-words">{p.titular}</p> : null}
          {p.apoyo ? <p className="font-light text-balance break-words">{p.apoyo}</p> : null}
        </div>
      ) : null}
      {p.descripcion ? <div className="flex min-w-[14rem] flex-1 flex-col gap-2">{p.descripcion}</div> : null}
    </div>
  );
}

const definidos = (items?: (string | undefined)[]) => (items ?? []).filter((x): x is string => Boolean(x));

// Las diapositivas de un carrusel, cada una en su cuadro numerado, en una tira
// que se desplaza de lado (también con el teclado).
function TiraDiapositivas(p: { diapositivas: string[] }) {
  return (
    <div role="region" aria-label="Diapositivas" tabIndex={0} className="overflow-x-auto rounded-lg pb-2 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
      <ol role="list" className="flex list-none gap-3">
        {p.diapositivas.map((texto, i) => (
          <li key={i} className="flex aspect-square w-44 shrink-0 flex-col gap-2 rounded-lg border bg-card p-3 shadow-xs">
            <span className="text-xs text-muted-foreground tabular-nums">
              {i + 1} / {p.diapositivas.length}
            </span>
            <span className="text-sm font-light break-words">{texto}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

// Las escenas de un video, en orden: lo que se ve (para quien graba) y lo que
// se dice (para quien escucha).
function Escenas(p: { escenas: { seVe?: string; seDice?: string }[] }) {
  return (
    <ol role="list" className="flex list-none flex-col gap-3 rounded-lg border bg-card p-4 shadow-xs">
      {p.escenas.map((e, i) => (
        <li key={i} className="grid grid-cols-[2ch_minmax(0,1fr)] gap-x-2">
          <span className="text-right font-medium text-primary tabular-nums">{i + 1}.</span>
          <span className="flex flex-col">
            {e.seVe ? <span className="text-sm text-muted-foreground">Se ve: {e.seVe}</span> : null}
            {e.seDice ? <span className="font-light">Se dice: {e.seDice}</span> : null}
          </span>
        </li>
      ))}
    </ol>
  );
}

// `avisos`: campos fuera de rango (RN-63); solo los manda la muestra.
// `canal`: la red de la fila, arriba de la publicación, como en su vista previa.
export function VistaPieza(p: { pieza: Parcial<Pieza>; avisos?: AvisoExtension[]; canal?: string }) {
  const campos = camposPieza(p.pieza);
  const titulos = titulosDelCuerpo(p.pieza.formato);
  const formato = p.pieza.formato;
  const texto = (c: CampoPieza) => String(campos[c]).trim();
  // El botón de una parte: muestra su nombre y se anuncia "Copiar <nombre>".
  const copiar = (c: CampoPieza, nombre: string, valor: string = String(campos[c])) => (
    <BotonCopiar texto={valor} etiqueta={nombre} nombre="Copiar" anuncio={`${nombre}: copiado.`} />
  );
  // Una parte de texto con su forma y su botón.
  const parteDeTexto = (c: CampoPieza, nombre: string): Parte => ({
    clave: c,
    contenido: <TextoCampo campo={c} texto={String(campos[c])} titulos={titulos} />,
    accion: copiar(c, nombre),
  });

  return (
    <div className="flex flex-col gap-8">
      {p.avisos && p.avisos.length > 0 ? <Avisos avisos={p.avisos} /> : null}
      {gruposPieza.map((grupo) => {
        const conTexto = grupo.campos.filter((c) => texto(c.campo) !== "");
        if (conTexto.length === 0) return null;
        const titulo = (c: CampoPieza) => grupo.campos.find((x) => x.campo === c)?.titulo ?? c;

        let partes: Parte[];
        let tarjeta = true;
        if (grupo.id === "DISENIO") {
          // Como la imagen: lienzo, tira de diapositivas o escenas, en el orden del Excel.
          tarjeta = false;
          partes = [];
          if (texto("titular") || texto("apoyo") || texto("descripcionVisual")) {
            const descripcion = texto("descripcionVisual") ? (
              <>
                <p className="text-xs font-medium text-muted-foreground">{titulo("descripcionVisual")}</p>
                <TextoCampo campo="descripcionVisual" texto={String(campos.descripcionVisual)} titulos={[]} />
              </>
            ) : null;
            partes.push({
              clave: "imagen",
              arriba: true,
              contenido: <Lienzo titular={texto("titular")} apoyo={texto("apoyo")} descripcion={descripcion} />,
              accion: (
                <>
                  {texto("titular") ? copiar("titular", titulo("titular"), texto("titular")) : null}
                  {texto("apoyo") ? copiar("apoyo", titulo("apoyo"), texto("apoyo")) : null}
                  {texto("descripcionVisual") ? copiar("descripcionVisual", "Descripción") : null}
                </>
              ),
            });
          }
          if (texto("diapositivasEscenas")) {
            const diapositivas = formato?.tipo === "CARRUSEL" ? definidos(formato.diapositivas) : [];
            const escenas = formato?.tipo === "VIDEO" ? (formato.escenas ?? []).filter((e) => e !== undefined && Boolean(e.seVe || e.seDice)) : [];
            const nombre = formato?.tipo === "CARRUSEL" ? "Diapositivas" : formato?.tipo === "VIDEO" ? "Escenas" : titulo("diapositivasEscenas");
            partes.push({
              clave: "diapositivasEscenas",
              contenido:
                diapositivas.length > 0 ? (
                  <TiraDiapositivas diapositivas={diapositivas} />
                ) : escenas.length > 0 ? (
                  <Escenas escenas={escenas} />
                ) : (
                  <TextoCampo campo="diapositivasEscenas" texto={String(campos.diapositivasEscenas)} titulos={[]} />
                ),
              accion: copiar("diapositivasEscenas", nombre),
            });
          }
          if (texto("duracion")) {
            partes.push({ ...parteDeTexto("duracion", "Duración"), contenido: <p>Duración: {texto("duracion")}{"\u00a0"}s</p> });
          }
        } else {
          partes = conTexto.map((c) => parteDeTexto(c.campo, c.titulo));
        }

        return (
          <GrupoPieza
            key={grupo.id}
            titulo={grupo.titulo}
            fondo={fondoGrupo[grupo.id]}
            accion={
              grupo.id === "PUBLICAR" ? (
                <BotonCopiar
                  texto={textoPublicacion(campos)}
                  etiqueta="Copiar publicación"
                  anuncio="Publicación copiada."
                  destacado
                />
              ) : null
            }
          >
            <Partes
              partes={partes}
              tarjeta={tarjeta}
              cabecera={grupo.id === "PUBLICAR" && p.canal ? <RedSocial canal={p.canal} className="text-sm" /> : undefined}
            />
          </GrupoPieza>
        );
      })}
    </div>
  );
}
