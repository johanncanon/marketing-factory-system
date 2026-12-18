"use client";

import {
  AlignLeftIcon,
  BanIcon,
  BookOpenIcon,
  CheckIcon,
  GemIcon,
  InfoIcon,
  MessagesSquareIcon,
  QuoteIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  UserRoundIcon,
  UsersRoundIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { esSinDato } from "@/src/dominio/piezas";
import type { Parcial, VozTonoMarca } from "@/src/servicios/plan";
import { partirUltimaPalabra } from "./bloques-texto";
import { TextoFrases } from "./texto-frases";

// Cuadro propio de la voz y tono de marca (RN-49 y RN-55): cómo habla la
// marca. La voz es fija; el tono cambia según la buyer persona. Arriba lo que
// define la voz (personalidad y tono) y, junto al tono, su ajuste para cada
// buyer persona, en pestañas; después cómo se escribe (también en pestañas),
// lo que la marca defiende y lo que nunca dice. Los ejes del tono son un dial:
// al aparecer la tarjeta, cada punto se desliza del centro a su lugar (sin
// movimiento si se pidió reducirlo). El origen de cada dato se consulta en un
// ícono tenue que se aviva al pasar por su fila. Acepta contenido parcial
// mientras llega. Se aprueba junto con la muestra.

type ConOrigen = { origen?: (string | undefined)[] };

const ejes = [
  { clave: "formalCasual", desde: "Formal", hasta: "Casual" },
  { clave: "serioDivertido", desde: "Serio", hasta: "Divertido" },
  { clave: "respetuosoIrreverente", desde: "Respetuoso", hasta: "Irreverente" },
  { clave: "sobrioEntusiasta", desde: "Sobrio", hasta: "Entusiasta" },
] as const;

const SEGMENTOS = [1, 2, 3, 4, 5] as const;

// Lectura en palabras de una posición de 1 a 5 entre dos polos.
function lecturaEje(posicion: number, desde: string, hasta: string): string {
  const a = desde.toLocaleLowerCase("es");
  const b = hasta.toLocaleLowerCase("es");
  switch (posicion) {
    case 1:
      return `Muy ${a}`;
    case 2:
      return `Más ${a} que ${b}`;
    case 3:
      return `Entre ${a} y ${b}`;
    case 4:
      return `Más ${b} que ${a}`;
    default:
      return `Muy ${b}`;
  }
}

// Mientras llega el contenido: una línea tenue en lugar de "…".
function Cargando({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("block h-3.5 animate-pulse rounded bg-muted motion-reduce:animate-none", className ?? "w-3/4")}
    />
  );
}

// De qué dato sale: un ícono que muestra las claves al pasar o enfocar.
function Origen({ origen }: ConOrigen) {
  const visibles = (origen ?? []).filter((o): o is string => Boolean(o));
  if (!visibles.length) return null;
  return (
    <Tooltip>
      <TooltipTrigger
        type="button"
        aria-label={`De dónde sale: ${visibles.join(", ")}`}
        // Tenue hasta pasar por su fila (`group/fila`) o llegar con Tab.
        className="ml-1 inline-flex size-5 translate-y-0.5 items-center justify-center rounded-full text-muted-foreground/40 transition-colors group-hover/fila:text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none"
      >
        <InfoIcon aria-hidden className="size-3.5" />
      </TooltipTrigger>
      <TooltipContent side="top" className="flex-col items-start gap-0.5">
        <span className="font-medium">Sale de</span>
        <span translate="no">{visibles.map((o) => (o === "ficha" ? "la ficha" : o)).join(", ")}</span>
      </TooltipContent>
    </Tooltip>
  );
}

// El texto con su ícono de origen pegado a la última palabra (en un span que
// no se corta): así el ícono nunca queda solo en una línea.
function TextoConOrigen({ texto, origen }: { texto: string } & ConOrigen) {
  const { inicio, ultima } = partirUltimaPalabra(texto);
  return (
    <>
      {inicio}
      <span className="whitespace-nowrap">
        {ultima}
        <Origen origen={origen} />
      </span>
    </>
  );
}

function SinDato() {
  return (
    <span className="inline-flex rounded-full border border-dashed px-2 py-0.5 text-xs text-muted-foreground">
      Sin dato en la entrevista
    </span>
  );
}

function Texto({
  texto,
  origen,
  className,
  porFrases = false,
}: { texto?: string; className?: string; porFrases?: boolean } & ConOrigen) {
  if (!texto) return <Cargando />;
  if (esSinDato(texto)) return <SinDato />;
  // Textos de varias frases: una por línea, con etiquetas y citas resaltadas.
  if (porFrases) return <TextoFrases texto={texto} alFinal={<Origen origen={origen} />} />;
  return (
    <span className={className}>
      <TextoConOrigen texto={texto} origen={origen} />
    </span>
  );
}

function Seccion(p: { icono: LucideIcon; titulo: string; ayuda?: string; children: React.ReactNode; className?: string }) {
  const Icono = p.icono;
  return (
    <section className={cn("flex flex-col gap-3", p.className)}>
      <div className="flex flex-col gap-0.5">
        <h4 className="flex items-center gap-2 text-base font-semibold text-balance">
          <Icono aria-hidden className="size-4 text-primary" />
          {p.titulo}
        </h4>
        {p.ayuda ? <p className="text-sm text-muted-foreground">{p.ayuda}</p> : null}
      </div>
      {p.children}
    </section>
  );
}

// La entrada del dial: al aparecer la lista de ejes en pantalla, cada punto
// sale del centro y se desliza a su lugar. Marca la lista con `data-tono`:
// "centro" (sin transición, al montar) y luego "listo" (con transición). Sin
// JavaScript, o si se pidió reducir el movimiento, los puntos ya están en su
// lugar y no se mueven.
function useEntradaDelTono() {
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const lista = ref.current;
    if (!lista || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    lista.dataset.tono = "centro";
    const observador = new IntersectionObserver(
      (entradas) => {
        if (!entradas.some((e) => e.isIntersecting)) return;
        observador.disconnect();
        // Un cuadro después, para que el navegador pinte el centro antes de mover.
        requestAnimationFrame(() => requestAnimationFrame(() => (lista.dataset.tono = "listo")));
      },
      { threshold: 0.4 },
    );
    observador.observe(lista);
    return () => observador.disconnect();
  }, []);
  return ref;
}

// El elemento central: la posición en cada eje como un dial, una pista con 5
// marcas y un punto donde está la marca, con el tramo desde el primer extremo
// relleno. `orden` escalona la entrada de cada eje.
function Eje(p: { posicion?: number; desde: string; hasta: string; explicacion?: string; orden: number } & ConOrigen) {
  const { posicion, desde, hasta } = p;
  const lectura = posicion ? lecturaEje(posicion, desde, hasta) : null;
  const fraccion = posicion ? (posicion - 1) / 4 : 0;
  // Al centro (posición 3) se llega con un desplazamiento de la pista entera.
  const alCentro = `${(0.5 - fraccion) * 100}%`;
  const retraso = { transitionDelay: `${p.orden * 90}ms` };
  return (
    <li className="group/fila flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium">{lectura ?? <Cargando className="w-32" />}</span>
        {posicion ? <span className="text-xs text-muted-foreground tabular-nums">{posicion} de 5</span> : null}
      </div>
      <div
        role="img"
        aria-label={
          lectura ? `${desde} a ${hasta}: ${lectura.toLocaleLowerCase("es")}, ${posicion} de 5` : `${desde} a ${hasta}`
        }
        // overflow-x-clip: mientras espera en el centro, la pista desplazada no se sale.
        className="grid grid-cols-[4.5rem_1fr_4.5rem] items-center gap-2 overflow-x-clip text-xs text-muted-foreground"
      >
        <span>{desde}</span>
        <span className="relative h-2 rounded-full bg-muted" aria-hidden>
          {/* Las 5 marcas de la pista. */}
          <span className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-between px-[3px]">
            {SEGMENTOS.map((n) => (
              <span key={n} className="size-0.5 rounded-full bg-muted-foreground/40" />
            ))}
          </span>
          {posicion ? (
            <>
              {/* El tramo relleno, del primer extremo al punto. */}
              <span
                className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-primary/25 [transform:var(--relleno)] group-data-[tono=centro]/tono:[transform:scaleX(0.5)] group-data-[tono=listo]/tono:[transition:transform_700ms_cubic-bezier(0.22,1,0.36,1)]"
                style={{ ...retraso, ["--relleno" as string]: `scaleX(${fraccion})` }}
              />
              {/* El punto: la pista entera se desplaza, así el punto viaja en proporción. */}
              <span
                className="absolute inset-0 group-data-[tono=centro]/tono:[transform:translateX(var(--al-centro))] group-data-[tono=listo]/tono:[transition:transform_700ms_cubic-bezier(0.22,1,0.36,1)]"
                style={{ ...retraso, ["--al-centro" as string]: alCentro }}
              >
                <span
                  className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-sm ring-3 ring-background"
                  style={{ left: `${fraccion * 100}%` }}
                />
              </span>
            </>
          ) : null}
        </span>
        <span className="text-right">{hasta}</span>
      </div>
      {p.explicacion ? (
        <p className="max-w-[36rem] text-sm text-balance text-muted-foreground">
          <Texto texto={p.explicacion} origen={p.origen} />
        </p>
      ) : null}
    </li>
  );
}

// Pestañas de la tarjeta. Desde 900 px de ancho van en columna a la izquierda
// y el texto a la derecha: así el texto conserva su ancho de lectura y el
// espacio de la derecha no queda vacío. Más angosto, van arriba, en fila (y
// pasan a otra fila si no caben). Con las flechas del teclado se pasa de una a
// otra. Un solo panel, del alto de su contenido, que entra con un fundido.
type Pestana = { valor: string; titulo: ReactNode; icono?: LucideIcon; contenido: ReactNode };

const EN_COLUMNA = "(min-width: 900px)";

// Si la consulta de ancho se cumple. En el servidor (y al hidratar) vale false:
// las pestañas llegan en fila y pasan a columna al cargar, sin desajustes.
function useAnchoMinimo(consulta: string) {
  return useSyncExternalStore(
    (avisar) => {
      const medio = window.matchMedia(consulta);
      medio.addEventListener("change", avisar);
      return () => medio.removeEventListener("change", avisar);
    },
    () => window.matchMedia(consulta).matches,
    () => false,
  );
}

function Pestanas(p: { nombre: string; pestanas: Pestana[] }) {
  const enColumna = useAnchoMinimo(EN_COLUMNA);
  if (p.pestanas.length === 0) return <Cargando />;
  return (
    <Tabs
      defaultValue={p.pestanas[0].valor}
      orientation={enColumna ? "vertical" : "horizontal"}
      className="gap-3 data-[orientation=vertical]:grid data-[orientation=vertical]:grid-cols-[minmax(11rem,15rem)_minmax(0,36rem)] data-[orientation=vertical]:items-start data-[orientation=vertical]:gap-8"
    >
      <TabsList
        variant="line"
        aria-label={p.nombre}
        className="w-full justify-start group-data-[orientation=horizontal]/tabs:h-auto group-data-[orientation=horizontal]/tabs:flex-wrap group-data-[orientation=horizontal]/tabs:gap-x-4 group-data-[orientation=horizontal]/tabs:gap-y-1 group-data-[orientation=horizontal]/tabs:border-b group-data-[orientation=horizontal]/tabs:pb-1 group-data-[orientation=vertical]/tabs:items-stretch group-data-[orientation=vertical]/tabs:gap-1 group-data-[orientation=vertical]/tabs:border-r group-data-[orientation=vertical]/tabs:p-0 group-data-[orientation=vertical]/tabs:pr-3"
      >
        {p.pestanas.map((t) => {
          const Icono = t.icono;
          return (
            <TabsTrigger
              key={t.valor}
              value={t.valor}
              // En columna, la marca de la activa es una barra sobre el borde
              // derecho de la lista (12 px de relleno + 1 px de borde).
              className="h-auto flex-none items-start px-1 py-1.5 text-left whitespace-normal [&_svg]:mt-0.5 group-data-[orientation=vertical]/tabs:py-2 group-data-[orientation=vertical]/tabs:after:right-[-14px]"
            >
              {Icono ? <Icono aria-hidden /> : null}
              {t.titulo}
            </TabsTrigger>
          );
        })}
      </TabsList>
      {p.pestanas.map((t) => (
        <TabsContent
          key={t.valor}
          value={t.valor}
          // Cada frase de "Cómo escribimos" es un bloque corto: líneas parejas.
          className="group/fila max-w-[36rem] text-base leading-[1.6] font-light text-pretty [&_p]:text-balance data-[state=active]:animate-in data-[state=active]:fade-in-0 data-[state=active]:slide-in-from-bottom-1 data-[state=active]:duration-200 motion-reduce:animate-none"
        >
          {t.contenido}
        </TabsContent>
      ))}
    </Tabs>
  );
}

function Resumen({ icono, children, color }: { icono: LucideIcon; children: React.ReactNode; color?: string }) {
  const Icono = icono;
  return (
    <li className="inline-flex items-center gap-1.5 rounded-full bg-background px-3 py-1 ring-1 ring-foreground/10">
      <Icono aria-hidden className={cn("size-3.5", color ?? "text-primary")} />
      {children}
    </li>
  );
}

export function VistaVozTonoMarca({ voz }: { voz: Parcial<VozTonoMarca> }) {
  const personalidad = (voz.personalidad ?? []).filter((p) => p !== undefined);
  const posturas = (voz.posturas ?? []).filter((p) => p !== undefined);
  const ajustes = (voz.ajustePorPersona ?? []).filter((a) => a !== undefined);
  const prohibido = (voz.prohibido ?? []).filter((f): f is string => Boolean(f));
  const gramatical = voz.personaGramatical?.valor;
  const tono = useEntradaDelTono();

  return (
    <TooltipProvider delayDuration={150}>
      <Card role="region" aria-labelledby="titulo-voz-tono-marca" className="gap-0 py-0">
        <CardHeader className="gap-3 border-b bg-accent/40 py-5">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <MessagesSquareIcon aria-hidden className="size-5" />
            </span>
            <div className="flex flex-col gap-1">
              <CardTitle>
                <h3 id="titulo-voz-tono-marca" className="text-xl font-semibold text-balance">
                  Voz y tono de marca
                </h3>
              </CardTitle>
              <CardDescription className="max-w-prose text-pretty">
                Cómo habla la marca. La voz es fija; el tono cambia según la buyer persona. Las piezas de abajo la
                ponen en práctica.
              </CardDescription>
            </div>
          </div>
          <ul className="flex flex-wrap gap-2 text-sm">
            {gramatical ? (
              <Resumen icono={gramatical === "YO" ? UserRoundIcon : UsersRoundIcon}>
                Habla como «{gramatical === "YO" ? "yo" : "nosotros"}»
              </Resumen>
            ) : null}
            {personalidad.length ? <Resumen icono={CheckIcon}>{personalidad.length} rasgos de personalidad</Resumen> : null}
            {prohibido.length ? (
              <Resumen icono={BanIcon} color="text-estado-alerta">
                {prohibido.length} frases que nunca usa
              </Resumen>
            ) : null}
          </ul>
        </CardHeader>

        <CardContent className="flex flex-col gap-7 py-6">
          <div className="grid gap-8 lg:grid-cols-2">
            <Seccion icono={SparklesIcon} titulo="Personalidad" ayuda="Lo que la marca es, y el exceso que evita.">
              <div className="grid grid-cols-2 gap-x-3 px-3 text-xs font-medium text-muted-foreground" aria-hidden>
                <span>Somos</span>
                <span>No somos</span>
              </div>
              <ul className="flex flex-col gap-2">
                {personalidad.length === 0 ? (
                  <li className="px-3">
                    <Cargando />
                  </li>
                ) : null}
                {personalidad.map((p, i) => (
                  <li
                    key={i}
                    className="group/fila grid grid-cols-2 items-start gap-3 rounded-lg border bg-background px-3 py-2.5 leading-[1.6] font-light text-balance"
                  >
                    <span className="flex items-start gap-1.5 font-medium">
                      <CheckIcon aria-hidden className="mt-1 size-3.5 shrink-0 text-primary" />
                      <span>
                        <span className="sr-only">Somos: </span>
                        {p.es ? <TextoConOrigen texto={p.es} origen={p.origen} /> : <Cargando className="w-20" />}
                      </span>
                    </span>
                    {/* Sin tachado: es texto que se lee. La × y el gris ya dicen "no". */}
                    <span className="flex items-start gap-1.5 text-muted-foreground">
                      <XIcon aria-hidden className="mt-1 size-3.5 shrink-0" />
                      <span>
                        <span className="sr-only">No somos: </span>
                        {p.noEs ?? ""}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </Seccion>

            <Seccion icono={SlidersHorizontalIcon} titulo="Tono" ayuda="Dónde se ubica la marca entre cada par de extremos.">
              <ul ref={tono} className="group/tono flex flex-col gap-4">
                {ejes.map(({ clave, desde, hasta }, i) => {
                  const eje = voz.ejesTono?.[clave];
                  return (
                    <Eje
                      key={clave}
                      orden={i}
                      posicion={eje?.posicion}
                      desde={desde}
                      hasta={hasta}
                      explicacion={eje?.explicacion}
                      origen={eje?.origen}
                    />
                  );
                })}
              </ul>
            </Seccion>
          </div>

          {/* Junto al tono, porque es su variación: la voz es fija y el tono se
              ajusta para cada grupo. */}
          <Seccion
            icono={UsersRoundIcon}
            titulo="Ajuste por buyer persona"
            ayuda="La misma voz, con otro tono para cada grupo."
            className="rounded-lg bg-accent/40 p-4"
          >
            <Pestanas
              nombre="Buyer personas"
              pestanas={ajustes.map((a, i) => ({
                valor: `persona-${i}`,
                icono: UsersRoundIcon,
                titulo: a.persona ?? <Cargando className="w-32" />,
                contenido: <Texto texto={a.ajuste} origen={a.origen} />,
              }))}
            />
          </Seccion>

          <Separator />

          <Seccion icono={AlignLeftIcon} titulo="Cómo escribimos">
            <Pestanas
              nombre="Cómo escribimos"
              pestanas={[
                {
                  valor: "gramatical",
                  icono: gramatical === "YO" ? UserRoundIcon : UsersRoundIcon,
                  titulo: "Persona gramatical",
                  contenido: gramatical ? (
                    <p>
                      <TextoConOrigen
                        texto={gramatical === "YO" ? "Primera persona: «yo»." : "Primera persona del plural: «nosotros»."}
                        origen={voz.personaGramatical?.origen}
                      />
                    </p>
                  ) : (
                    <Cargando />
                  ),
                },
                { valor: "ritmo", icono: AlignLeftIcon, titulo: "Ritmo", contenido: <Texto {...voz.ritmo} porFrases /> },
                {
                  valor: "tecnicismos",
                  icono: BookOpenIcon,
                  titulo: "Tecnicismos",
                  contenido: <Texto {...voz.tecnicismos} porFrases />,
                },
                { valor: "metaforas", icono: SparklesIcon, titulo: "Metáforas", contenido: <Texto {...voz.metaforas} porFrases /> },
              ]}
            />
          </Seccion>

          <Separator />

          <div className="grid gap-8 lg:grid-cols-[3fr_2fr]">
            <Seccion icono={QuoteIcon} titulo="Lo que defendemos">
              <ul className="flex flex-col gap-2">
                {posturas.length === 0 ? (
                  <li>
                    <Cargando />
                  </li>
                ) : null}
                {posturas.map((p, i) => (
                  <li key={i} className="group/fila max-w-[36rem] border-l-2 border-primary/60 py-0.5 pl-3 leading-[1.6] font-light text-balance">
                    <Texto {...p} />
                  </li>
                ))}
              </ul>
            </Seccion>
            <Seccion icono={GemIcon} titulo="Qué es premium">
              <div className="group/fila max-w-[36rem] rounded-lg bg-accent px-4 py-3 leading-[1.6] font-light text-pretty text-accent-foreground">
                <Texto {...voz.premium} />
              </div>
            </Seccion>
          </div>

          <Separator />

          <Seccion
            icono={BanIcon}
            titulo="Nunca decimos"
            ayuda="Relleno de marketing y frases donde la marca habla de sí misma."
          >
            {prohibido.length ? (
              <ul className="flex flex-wrap gap-2">
                {prohibido.map((f, i) => (
                  <li
                    key={i}
                    className="inline-flex max-w-full items-start gap-1.5 rounded-full bg-estado-alerta-fondo px-3 py-1 text-sm break-words text-estado-alerta"
                  >
                    <BanIcon aria-hidden className="mt-0.5 size-3.5 shrink-0" />
                    <span>«{f}»</span>
                  </li>
                ))}
              </ul>
            ) : (
              <Cargando className="w-1/2" />
            )}
          </Seccion>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}
