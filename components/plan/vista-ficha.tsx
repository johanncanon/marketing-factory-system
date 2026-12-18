import {
  CalendarCheckIcon,
  CircleDashedIcon,
  CircleHelpIcon,
  CompassIcon,
  GaugeIcon,
  HeartCrackIcon,
  ImageIcon,
  LandmarkIcon,
  ListChecksIcon,
  MegaphoneIcon,
  RouteIcon,
  TargetIcon,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Ficha, Parcial } from "@/src/servicios/plan";
import { etiquetaDeVineta, mayuscula } from "./bloques-texto";

// Vista legible de la ficha (RN-42). Acepta contenido parcial mientras llega.
// Rebanada 9 (RN-64): los dolores de los clientes, la base de las buyer
// personas, van antes de las demás listas. Para leerla en diagonal: cada
// bloque con su ícono (como la tarjeta de voz y tono), las viñetas "Etiqueta:
// valor" con la etiqueta resaltada, las 6 fases en dos columnas que fluyen sin
// huecos y las listas cortas (pilares, canales, formatos) como etiquetas.

const definidos = (elementos?: (string | undefined)[]) => (elementos ?? []).filter((e): e is string => Boolean(e));

function Titulo(p: { icono: LucideIcon; children: string }) {
  const Icono = p.icono;
  return (
    <h3 className="flex items-center gap-2 text-lg font-semibold text-balance">
      <Icono aria-hidden className="size-4 shrink-0 text-primary" />
      {p.children}
    </h3>
  );
}

// Una viñeta, con la primera letra en mayúscula y su etiqueta resaltada.
function Vineta(p: { texto: string; className?: string }) {
  const { etiqueta, valor } = etiquetaDeVineta(mayuscula(p.texto));
  return (
    <li className={p.className}>
      {etiqueta ? (
        <>
          <span className="font-medium">{etiqueta}:</span> {valor}
        </>
      ) : (
        valor
      )}
    </li>
  );
}

// `columnas`: la lista fluye en dos columnas (sin cortar una viñeta), para
// que las líneas no pasen de unos 70 caracteres.
function Lista(p: { icono: LucideIcon; titulo: string; elementos?: (string | undefined)[]; columnas?: boolean; className?: string }) {
  const visibles = definidos(p.elementos);
  return (
    <div className={cn("flex flex-col gap-2", p.className)}>
      <Titulo icono={p.icono}>{p.titulo}</Titulo>
      {visibles.length ? (
        <ul className={cn("list-disc pl-5 font-light marker:text-muted-foreground", p.columnas && "gap-x-12 md:columns-2")}>
          {visibles.map((e, i) => (
            <Vineta key={i} texto={e} className="mb-1.5 break-inside-avoid" />
          ))}
        </ul>
      ) : (
        <p className="font-light text-muted-foreground">Nada.</p>
      )}
    </div>
  );
}

// Una lista corta como etiquetas.
function Etiquetas(p: { icono: LucideIcon; titulo: string; elementos?: (string | undefined)[] }) {
  const visibles = definidos(p.elementos);
  return (
    <div className="flex flex-col gap-2">
      <Titulo icono={p.icono}>{p.titulo}</Titulo>
      {visibles.length ? (
        <ul role="list" className="flex flex-wrap gap-2">
          {visibles.map((e, i) => (
            <li key={i} className="max-w-full rounded-full bg-background px-3 py-1 text-sm break-words ring-1 ring-foreground/10">
              {mayuscula(e)}
            </li>
          ))}
        </ul>
      ) : (
        <p className="font-light text-muted-foreground">Nada.</p>
      )}
    </div>
  );
}

export function VistaFicha({ ficha }: { ficha: Parcial<Ficha> }) {
  const s = ficha.secciones ?? {};
  const fases: { icono: LucideIcon; titulo: string; elementos?: (string | undefined)[] }[] = [
    { icono: CompassIcon, titulo: "Situación", elementos: s.situacion },
    { icono: TargetIcon, titulo: "Objetivos", elementos: s.objetivos },
    { icono: RouteIcon, titulo: "Estrategia", elementos: s.estrategia },
    { icono: ListChecksIcon, titulo: "Táctica", elementos: s.tactica },
    { icono: CalendarCheckIcon, titulo: "Acción", elementos: s.accion },
    { icono: GaugeIcon, titulo: "Control", elementos: s.control },
  ];
  return (
    <div className="flex flex-col gap-6">
      {/* Las 6 fases fluyen de arriba abajo en dos columnas, en su orden y sin
          partir una fase (una fase partida deja viñetas sin título). */}
      <div className="-mb-6 gap-x-12 md:columns-2">
        {fases.map((f) => (
          <Lista key={f.titulo} {...f} className="mb-6 break-inside-avoid" />
        ))}
      </div>
      <div className="border-t pt-6">
        <Lista icono={HeartCrackIcon} titulo="Dolores de los clientes" elementos={ficha.dolores} columnas />
      </div>
      <div className="grid gap-x-12 gap-y-6 border-t pt-6 md:grid-cols-2">
        <Lista icono={CircleHelpIcon} titulo="Supuestos" elementos={ficha.supuestos} />
        <Lista icono={CircleDashedIcon} titulo="Pendientes" elementos={ficha.pendientes} />
      </div>
      <div className="grid gap-x-12 gap-y-6 border-t pt-6 md:grid-cols-3">
        <Etiquetas icono={LandmarkIcon} titulo="Pilares" elementos={ficha.pilares} />
        <Etiquetas icono={MegaphoneIcon} titulo="Canales" elementos={ficha.canales} />
        <Etiquetas icono={ImageIcon} titulo="Formatos" elementos={ficha.formatos} />
      </div>
    </div>
  );
}
