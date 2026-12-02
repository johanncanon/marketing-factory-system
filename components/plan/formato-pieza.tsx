import {
  ClapperboardIcon,
  GalleryHorizontalIcon,
  ImageIcon,
  MailIcon,
  NewspaperIcon,
  TextIcon,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import type { FormatoPieza, Parcial } from "@/src/servicios/plan";

// Rebanada 7: vista previa de los campos propios de cada formato (RN-51),
// para verlos como se publican y no como una lista. Solo muestra lo que ya
// llega; acepta contenido parcial mientras se redacta.

const definidos = (items?: (string | undefined)[]) => (items ?? []).filter((x): x is string => Boolean(x));

type TipoPieza = FormatoPieza["tipo"];

// Nombre, ícono y qué muestra la vista previa de cada tipo (RN-51).
export const tiposPieza: Record<TipoPieza, { nombre: string; Icono: LucideIcon; ayuda: string }> = {
  CARRUSEL: { nombre: "Carrusel", Icono: GalleryHorizontalIcon, ayuda: "Diapositivas en orden" },
  VIDEO: { nombre: "Video o reel", Icono: ClapperboardIcon, ayuda: "Escenas en orden" },
  IMAGEN: { nombre: "Pieza visual", Icono: ImageIcon, ayuda: "Texto que va sobre el diseño" },
  TEXTO: { nombre: "Solo texto", Icono: TextIcon, ayuda: "" },
  CORREO: { nombre: "Correo", Icono: MailIcon, ayuda: "Así se ve en la bandeja de entrada" },
  BLOG: { nombre: "Artículo de blog", Icono: NewspaperIcon, ayuda: "Estructura del artículo" },
};

// Dice qué es la vista previa y para qué red. El título es el formato del
// calendario (lo que planeó el consultor), el mismo del encabezado de la
// pieza; el nombre del tipo solo se usa si no llega.
function Encabezado(p: { tipo: TipoPieza; canal?: string; formatoPlan?: string; detalle?: string }) {
  const { Icono, ayuda } = tiposPieza[p.tipo];
  const nombre = p.formatoPlan ?? tiposPieza[p.tipo].nombre;
  return (
    <div className="flex items-start gap-2.5">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-secondary text-foreground">
        <Icono aria-hidden className="size-4" />
      </span>
      <span className="flex flex-col">
        <span className="font-semibold">
          {nombre}
          {p.canal && p.tipo !== "CORREO" ? <span className="font-normal text-muted-foreground"> · {p.canal}</span> : null}
        </span>
        <span className="text-sm text-muted-foreground">
          {ayuda}
          {p.detalle ? ` · ${p.detalle}` : ""}
        </span>
      </span>
    </div>
  );
}

function Carrusel(p: { diapositivas: string[] }) {
  return (
    <div className="flex flex-col gap-2">
      <ScrollArea className="w-full">
        <ol className="flex gap-3 pb-3">
          {p.diapositivas.map((texto, i) => (
            <li
              key={i}
              className={
                i === 0
                  ? "flex aspect-square w-44 shrink-0 flex-col gap-2 rounded-lg bg-primary p-3 text-primary-foreground"
                  : "flex aspect-square w-44 shrink-0 flex-col gap-2 rounded-lg border bg-card p-3"
              }
            >
              <span className="text-xs tabular-nums opacity-80">
                {i + 1} / {p.diapositivas.length}
              </span>
              <span className="line-clamp-6 text-sm">{texto}</span>
            </li>
          ))}
        </ol>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}

function Video(p: { escenas: string[]; duracion?: number }) {
  return (
    <div className="flex flex-col gap-3">
      {p.duracion !== undefined ? (
        <Badge variant="outline" className="w-fit">
          Duración: {p.duracion} s
        </Badge>
      ) : null}
      <ol className="flex flex-col">
        {p.escenas.map((escena, i) => (
          <li key={i} className="relative flex gap-3 pb-4 last:pb-0">
            {/* Línea de tiempo: un punto por escena unido al siguiente. */}
            <span aria-hidden className="flex flex-col items-center">
              <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary" />
              {i < p.escenas.length - 1 ? <span className="w-px flex-1 bg-border" /> : null}
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-muted-foreground">Escena {i + 1}</span>
              <span className="text-sm">{escena}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Imagen(p: { texto: string }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex aspect-[4/5] w-full max-w-64 items-center justify-center rounded-lg bg-secondary p-6">
        <p className="text-center text-xl font-semibold text-balance">{p.texto}</p>
      </div>
    </div>
  );
}

function Correo(p: { asunto?: string; preencabezado?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-3 rounded-lg border bg-card p-3">
        <span aria-hidden className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
        <div className="flex min-w-0 flex-col">
          <span className="font-semibold">{p.asunto ?? "…"}</span>
          <span className="truncate text-sm text-muted-foreground">{p.preencabezado}</span>
        </div>
      </div>
    </div>
  );
}

function Blog(p: { titulo?: string; palabrasClave: string[]; subtitulos: string[] }) {
  return (
    <div className="flex flex-col gap-3">
      {p.titulo ? <p className="text-lg font-semibold text-balance">{p.titulo}</p> : null}
      {p.palabrasClave.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {p.palabrasClave.map((x) => (
            <Badge key={x} variant="secondary">
              {x}
            </Badge>
          ))}
        </div>
      ) : null}
      {p.subtitulos.length > 0 ? (
        <ol className="flex flex-col gap-1.5 border-l-2 pl-3">
          {p.subtitulos.map((x, i) => (
            <li key={i} className="text-sm">
              <span className="mr-2 text-muted-foreground tabular-nums">{i + 1}.</span>
              {x}
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}

// El cuerpo de la vista previa y un detalle para el encabezado, o null si el
// formato no tiene campos propios (TEXTO) o aún no llegaron.
function cuerpo(f: Parcial<FormatoPieza>): { vista: React.ReactNode; detalle?: string } | null {
  switch (f.tipo) {
    case "CARRUSEL": {
      const diapositivas = definidos(f.diapositivas);
      return diapositivas.length > 0
        ? { vista: <Carrusel diapositivas={diapositivas} />, detalle: `${diapositivas.length} diapositivas` }
        : null;
    }
    case "VIDEO": {
      const escenas = definidos(f.escenas);
      return escenas.length > 0
        ? { vista: <Video escenas={escenas} duracion={f.duracionSegundos} />, detalle: `${escenas.length} escenas` }
        : null;
    }
    case "IMAGEN":
      return f.textoEnImagen ? { vista: <Imagen texto={f.textoEnImagen} /> } : null;
    case "CORREO":
      return f.asunto || f.preencabezado ? { vista: <Correo asunto={f.asunto} preencabezado={f.preencabezado} /> } : null;
    case "BLOG":
      return {
        vista: <Blog titulo={f.titulo} palabrasClave={definidos(f.palabrasClave)} subtitulos={definidos(f.subtitulos)} />,
      };
    default:
      return null;
  }
}

// La vista previa del formato con su encabezado, o null si no hay nada que
// mostrar. Es una función y no un componente para que quien la usa sepa si
// hay algo que mostrar y reparta el espacio.
export function vistaFormato(
  f: Parcial<FormatoPieza> | undefined,
  contexto: { canal?: string; formatoPlan?: string } = {},
): React.ReactNode {
  if (!f?.tipo) return null;
  const c = cuerpo(f);
  if (!c) return null;
  return (
    <div className="flex flex-col gap-3">
      <Encabezado tipo={f.tipo} canal={contexto.canal} formatoPlan={contexto.formatoPlan} detalle={c.detalle} />
      {c.vista}
    </div>
  );
}
