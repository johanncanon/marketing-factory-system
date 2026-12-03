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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { esSinDato } from "@/src/dominio/piezas";
import type { Parcial, VozTonoMarca } from "@/src/servicios/plan";
import { TextoFrases } from "./texto-frases";

// Cuadro propio de la voz y tono de marca (RN-49 y RN-55): cómo habla la
// marca. La voz es fija; el tono cambia según la buyer persona. Arriba lo que
// define la voz (personalidad y tono); después cómo se escribe, lo que la
// marca defiende, el ajuste por buyer persona y lo que nunca dice. El origen
// de cada dato se consulta en un ícono, sin ensuciar la lectura. Acepta
// contenido parcial mientras llega. Se aprueba junto con la muestra.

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
        className="ml-1 inline-flex size-5 translate-y-0.5 items-center justify-center rounded-full text-muted-foreground/70 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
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
      {texto}
      <Origen origen={origen} />
    </span>
  );
}

function Seccion(p: { icono: LucideIcon; titulo: string; ayuda?: string; children: React.ReactNode; className?: string }) {
  const Icono = p.icono;
  return (
    <section className={cn("flex flex-col gap-3", p.className)}>
      <div className="flex flex-col gap-0.5">
        <h4 className="flex items-center gap-2 text-base font-semibold">
          <Icono aria-hidden className="size-4 text-primary" />
          {p.titulo}
        </h4>
        {p.ayuda ? <p className="text-sm text-muted-foreground">{p.ayuda}</p> : null}
      </div>
      {p.children}
    </section>
  );
}

// El elemento central: la posición en cada eje como una barra de 5 segmentos.
function Eje(p: { posicion?: number; desde: string; hasta: string; explicacion?: string } & ConOrigen) {
  const { posicion, desde, hasta } = p;
  const lectura = posicion ? lecturaEje(posicion, desde, hasta) : null;
  return (
    <li className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium">{lectura ?? <Cargando className="w-32" />}</span>
        {posicion ? <span className="text-xs text-muted-foreground tabular-nums">{posicion} de 5</span> : null}
      </div>
      <div
        role="img"
        aria-label={
          lectura ? `${desde} a ${hasta}: ${lectura.toLocaleLowerCase("es")}, ${posicion} de 5` : `${desde} a ${hasta}`
        }
        className="grid grid-cols-[4.5rem_1fr_4.5rem] items-center gap-2 text-xs text-muted-foreground"
      >
        <span>{desde}</span>
        <span className="grid grid-cols-5 gap-1" aria-hidden>
          {SEGMENTOS.map((n) => (
            <span
              key={n}
              className={cn(
                "h-2 rounded-full",
                posicion === n ? "bg-primary" : posicion && n < posicion ? "bg-primary/25" : "bg-muted",
              )}
            />
          ))}
        </span>
        <span className="text-right">{hasta}</span>
      </div>
      {p.explicacion ? (
        <p className="text-sm text-muted-foreground">
          <Texto texto={p.explicacion} origen={p.origen} />
        </p>
      ) : null}
    </li>
  );
}

function Mini(p: { icono: LucideIcon; titulo: string; children: React.ReactNode }) {
  const Icono = p.icono;
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border bg-background p-3">
      <span className="flex items-center gap-1.5 text-sm font-semibold">
        <Icono aria-hidden className="size-4 text-muted-foreground" />
        {p.titulo}
      </span>
      <div className="text-sm leading-relaxed">{p.children}</div>
    </div>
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
                  <li key={i} className="grid grid-cols-2 items-start gap-3 rounded-lg border bg-background px-3 py-2.5">
                    <span className="flex items-start gap-1.5 font-medium">
                      <CheckIcon aria-hidden className="mt-1 size-3.5 shrink-0 text-primary" />
                      <span>
                        <span className="sr-only">Somos: </span>
                        {p.es ?? <Cargando className="w-20" />}
                        <Origen origen={p.origen} />
                      </span>
                    </span>
                    <span className="flex items-start gap-1.5 text-muted-foreground">
                      <XIcon aria-hidden className="mt-1 size-3.5 shrink-0" />
                      <span className="line-through decoration-muted-foreground/40">
                        <span className="sr-only">No somos: </span>
                        {p.noEs ?? ""}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </Seccion>

            <Seccion icono={SlidersHorizontalIcon} titulo="Tono" ayuda="Dónde se ubica la marca entre cada par de extremos.">
              <ul className="flex flex-col gap-4">
                {ejes.map(({ clave, desde, hasta }) => {
                  const eje = voz.ejesTono?.[clave];
                  return (
                    <Eje
                      key={clave}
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

          <Separator />

          <Seccion icono={AlignLeftIcon} titulo="Cómo escribimos">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Mini icono={gramatical === "YO" ? UserRoundIcon : UsersRoundIcon} titulo="Persona gramatical">
                {gramatical ? (
                  <>
                    {gramatical === "YO" ? "Primera persona: «yo»." : "Primera persona del plural: «nosotros»."}
                    <Origen origen={voz.personaGramatical?.origen} />
                  </>
                ) : (
                  <Cargando />
                )}
              </Mini>
              <Mini icono={AlignLeftIcon} titulo="Ritmo">
                <Texto {...voz.ritmo} porFrases />
              </Mini>
              <Mini icono={BookOpenIcon} titulo="Tecnicismos">
                <Texto {...voz.tecnicismos} porFrases />
              </Mini>
              <Mini icono={SparklesIcon} titulo="Metáforas">
                <Texto {...voz.metaforas} porFrases />
              </Mini>
            </div>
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
                  <li key={i} className="border-l-2 border-primary/60 py-0.5 pl-3 leading-relaxed">
                    <Texto {...p} />
                  </li>
                ))}
              </ul>
            </Seccion>
            <Seccion icono={GemIcon} titulo="Qué es premium">
              <div className="rounded-lg bg-accent px-4 py-3 leading-relaxed text-accent-foreground">
                <Texto {...voz.premium} />
              </div>
            </Seccion>
          </div>

          <Separator />

          <Seccion
            icono={UsersRoundIcon}
            titulo="Ajuste por buyer persona"
            ayuda="La misma voz, con otro tono para cada grupo."
          >
            <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {ajustes.length === 0 ? (
                <li>
                  <Cargando />
                </li>
              ) : null}
              {ajustes.map((a, i) => (
                <li key={i} className="flex flex-col gap-1.5 rounded-lg border bg-background p-3">
                  <span className="flex items-start gap-1.5 font-semibold">
                    <UsersRoundIcon aria-hidden className="mt-1 size-3.5 shrink-0 text-primary" />
                    {a.persona ?? <Cargando className="w-32" />}
                  </span>
                  <span className="text-sm leading-relaxed">
                    <Texto texto={a.ajuste} origen={a.origen} />
                  </span>
                </li>
              ))}
            </ul>
          </Seccion>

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
