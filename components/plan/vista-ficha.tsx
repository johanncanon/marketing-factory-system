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
import { Fragment } from "react";
import { cn } from "@/lib/utils";
import { partesConFormato } from "@/src/dominio/formato";
import type { BloqueFicha, Ficha, Parcial } from "@/src/servicios/plan";
import { etiquetaDeVineta, mayuscula } from "./bloques-texto";
import { EditarBloqueFicha, type EdicionFicha } from "./editar-bloque-ficha";

// Vista legible de la ficha (RN-42). Acepta contenido parcial mientras llega.
// Rebanada 9 (RN-64): los dolores de los clientes, la base de las buyer
// personas, van antes de las demás listas. Para leerla en diagonal: cada
// bloque con su ícono (como la tarjeta de voz y tono), las viñetas "Etiqueta:
// valor" con la etiqueta resaltada, las 6 fases en dos columnas que fluyen sin
// huecos y las listas cortas (pilares, canales, formatos) como etiquetas.
// RN-44 (excepción): en borrador, cada bloque trae su botón «Editar».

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

// RN-44: *negrita* y _cursiva_, como en WhatsApp. Sin `formato`, el texto va
// tal cual (los dolores se copian exactos en el embudo y el calendario).
// La primera letra en mayúscula aunque el texto empiece con una marca
// ("*café*" se ve "Café"). Sin formato, como `mayuscula`.
function inicial(texto: string, formato: boolean): string {
  if (!formato) return mayuscula(texto);
  return texto.replace(/^([*_]*)(\p{L})/u, (_, marcas: string, letra: string) => marcas + letra.toLocaleUpperCase("es"));
}

// `enEtiqueta`: la etiqueta ya va en font-medium, así que su negrita sube un grado.
function Texto(p: { texto: string; formato: boolean; enEtiqueta?: boolean }) {
  if (!p.formato) return p.texto;
  const peso = p.enEtiqueta ? "font-semibold" : "font-medium";
  return partesConFormato(p.texto).map((t, i) => {
    const cursiva = t.cursiva ? <em>{t.texto}</em> : t.texto;
    return <Fragment key={i}>{t.negrita ? <strong className={peso}>{cursiva}</strong> : cursiva}</Fragment>;
  });
}

// Una viñeta, con la primera letra en mayúscula y su etiqueta resaltada.
function Vineta(p: { texto: string; formato: boolean; className?: string }) {
  const { etiqueta, valor } = etiquetaDeVineta(inicial(p.texto, p.formato));
  return (
    <li className={p.className}>
      {etiqueta ? (
        <>
          <span className="font-medium">
            <Texto texto={etiqueta} formato={p.formato} enEtiqueta />:
          </span>{" "}
          <Texto texto={valor} formato={p.formato} />
        </>
      ) : (
        <Texto texto={valor} formato={p.formato} />
      )}
    </li>
  );
}

// `columnas`: la lista fluye en dos columnas (sin cortar una viñeta), para
// que las líneas no pasen de unos 70 caracteres.
type Bloque = {
  icono: LucideIcon;
  titulo: string;
  bloque: BloqueFicha;
  elementos?: (string | undefined)[];
  edicion: EdicionFicha;
};

// `formato`: las viñetas aceptan *negrita* y _cursiva_ (RN-44); los dolores no.
function Lista(p: Bloque & { columnas?: boolean; formato?: boolean; className?: string }) {
  const visibles = definidos(p.elementos);
  return (
    <div className={cn("flex flex-col gap-2", p.className)}>
      <EditarBloqueFicha
        titulo={<Titulo icono={p.icono}>{p.titulo}</Titulo>}
        nombre={p.titulo}
        bloque={p.bloque}
        elementos={visibles}
        formato={p.formato}
        edicion={p.edicion}
      >
        {visibles.length ? (
          <ul className={cn("list-disc pl-5 font-light marker:text-muted-foreground", p.columnas && "gap-x-12 md:columns-2")}>
            {visibles.map((e, i) => (
              <Vineta key={i} texto={e} formato={p.formato ?? false} className="mb-1.5 break-inside-avoid" />
            ))}
          </ul>
        ) : (
          <p className="font-light text-muted-foreground">Nada.</p>
        )}
      </EditarBloqueFicha>
    </div>
  );
}

// Una lista corta como etiquetas. `formato`: pilares y canales aceptan
// *negrita* y _cursiva_ (RN-44); los formatos no.
function Etiquetas(p: Bloque & { formato?: boolean }) {
  const visibles = definidos(p.elementos);
  return (
    <div className="flex flex-col gap-2">
      <EditarBloqueFicha
        titulo={<Titulo icono={p.icono}>{p.titulo}</Titulo>}
        nombre={p.titulo}
        bloque={p.bloque}
        elementos={visibles}
        etiquetas
        formato={p.formato}
        edicion={p.edicion}
      >
        {visibles.length ? (
          <ul role="list" className="flex flex-wrap gap-2">
            {visibles.map((e, i) => (
              <li key={i} className="max-w-full rounded-lg bg-background px-3 py-1.5 text-sm break-words ring-1 ring-foreground/10">
                <Texto texto={inicial(e, p.formato ?? false)} formato={p.formato ?? false} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="font-light text-muted-foreground">Nada.</p>
        )}
      </EditarBloqueFicha>
    </div>
  );
}

// `edicion`: solo con la ficha en borrador, guardada y sin generación en curso.
export function VistaFicha({ ficha, edicion = null }: { ficha: Parcial<Ficha>; edicion?: EdicionFicha }) {
  const s = ficha.secciones ?? {};
  const fases: Bloque[] = [
    { icono: CompassIcon, titulo: "Situación", bloque: "situacion", elementos: s.situacion, edicion },
    { icono: TargetIcon, titulo: "Objetivos", bloque: "objetivos", elementos: s.objetivos, edicion },
    { icono: RouteIcon, titulo: "Estrategia", bloque: "estrategia", elementos: s.estrategia, edicion },
    { icono: ListChecksIcon, titulo: "Táctica", bloque: "tactica", elementos: s.tactica, edicion },
    { icono: CalendarCheckIcon, titulo: "Acción", bloque: "accion", elementos: s.accion, edicion },
    { icono: GaugeIcon, titulo: "Control", bloque: "control", elementos: s.control, edicion },
  ];
  return (
    <div className="flex flex-col gap-6">
      {/* Las 6 fases fluyen de arriba abajo en dos columnas, en su orden y sin
          partir una fase (una fase partida deja viñetas sin título). */}
      <div className="-mb-6 gap-x-12 md:columns-2">
        {fases.map((f) => (
          <Lista key={f.titulo} {...f} formato className="mb-6 break-inside-avoid" />
        ))}
      </div>
      <div className="border-t pt-6">
        <Lista
          icono={HeartCrackIcon}
          titulo="Dolores de los clientes"
          bloque="dolores"
          elementos={ficha.dolores}
          edicion={edicion}
          columnas
        />
      </div>
      <div className="grid gap-x-12 gap-y-6 border-t pt-6 md:grid-cols-2">
        <Lista icono={CircleHelpIcon} titulo="Supuestos" bloque="supuestos" elementos={ficha.supuestos} edicion={edicion} formato />
        <Lista
          icono={CircleDashedIcon}
          titulo="Pendientes"
          bloque="pendientes"
          elementos={ficha.pendientes}
          edicion={edicion}
          formato
        />
      </div>
      <div className="grid gap-x-12 gap-y-6 border-t pt-6 md:grid-cols-3">
        <Etiquetas icono={LandmarkIcon} titulo="Pilares" bloque="pilares" elementos={ficha.pilares} edicion={edicion} formato />
        <Etiquetas icono={MegaphoneIcon} titulo="Canales" bloque="canales" elementos={ficha.canales} edicion={edicion} formato />
        <Etiquetas icono={ImageIcon} titulo="Formatos" bloque="formatos" elementos={ficha.formatos} edicion={edicion} />
      </div>
    </div>
  );
}
