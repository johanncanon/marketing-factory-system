import {
  CalendarDaysIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  CircleIcon,
  LayoutTemplateIcon,
  PencilLineIcon,
  RefreshCwIcon,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { etapasRace } from "@/src/config/etapas-race";
import type { EtapaRace } from "@/src/dominio/tipos";
// Solo tipos: no se incluye código del servidor en el navegador.
import type { EstadoEntregable, EstadoPieza, FilaCalendario, FormatoPieza } from "@/src/servicios/plan";
import { esTipoPieza, tiposPieza } from "./formato-pieza";
import { RedSocial } from "./red-social";

// Rebanada 7: el estado se distingue de un vistazo por ícono, color y texto
// (nunca solo por color). Las etiquetas son las mismas de las rebanadas 4 y 5.

type Variante = "bien" | "pendiente" | "revisar" | "alerta" | "neutro";
type Aspecto = { texto: string; variante: Variante; Icono: LucideIcon };

const aspectoCapa: Record<EstadoEntregable, Aspecto> = {
  BORRADOR: { texto: "Borrador", variante: "pendiente", Icono: PencilLineIcon },
  APROBADA: { texto: "Aprobada", variante: "bien", Icono: CircleCheckIcon },
  DESACTUALIZADA: { texto: "Desactualizada", variante: "alerta", Icono: RefreshCwIcon },
};

const aspectoPieza: Record<EstadoPieza, Aspecto> = {
  REDACTADA: { texto: "Redactada", variante: "pendiente", Icono: PencilLineIcon },
  APROBADA: { texto: "Aprobada", variante: "bien", Icono: CircleCheckIcon },
  REVISION_HUMANA: { texto: "Revisión humana", variante: "revisar", Icono: CircleAlertIcon },
  DESACTUALIZADA: { texto: "Desactualizada", variante: "alerta", Icono: RefreshCwIcon },
};

function Etiqueta(p: Aspecto & { grande?: boolean }) {
  const { Icono } = p;
  return (
    <Badge variant={p.variante} size={p.grande ? "lg" : "default"}>
      <Icono data-icon="inline-start" />
      {p.texto}
    </Badge>
  );
}

export function EstadoCapa(p: { estado: EstadoEntregable | null; grande?: boolean }) {
  if (!p.estado) return <Etiqueta texto="Sin generar" variante="neutro" Icono={CircleIcon} grande={p.grande} />;
  return <Etiqueta {...aspectoCapa[p.estado]} grande={p.grande} />;
}

export function EstadoPiezaEtiqueta(p: { estado: EstadoPieza | null; enCurso?: string }) {
  if (p.enCurso) return <Etiqueta texto={p.enCurso} variante="neutro" Icono={CircleDashedIcon} />;
  if (!p.estado) return <Etiqueta texto="Sin redactar" variante="neutro" Icono={CircleIcon} />;
  return <Etiqueta {...aspectoPieza[p.estado]} />;
}

// Clases literales para que Tailwind las genere (mismos colores que el Excel).
const puntoEtapa: Record<EtapaRace, string> = {
  ALCANCE: "bg-etapa-alcance",
  INTERACCION: "bg-etapa-interaccion",
  CONVERSION: "bg-etapa-conversion",
  FIDELIZACION: "bg-etapa-fidelizacion",
};

const fondoEtapa: Record<EtapaRace, string> = {
  ALCANCE: "bg-etapa-alcance-fondo",
  INTERACCION: "bg-etapa-interaccion-fondo",
  CONVERSION: "bg-etapa-conversion-fondo",
  FIDELIZACION: "bg-etapa-fidelizacion-fondo",
};

const esEtapa = (valor: string | undefined): valor is EtapaRace => valor !== undefined && valor in etapasRace;

// Etapa RACE con su color. Acepta texto parcial mientras llega el streaming.
export function EtapaEtiqueta(p: { etapa: string | undefined }) {
  if (!esEtapa(p.etapa)) return <span>{p.etapa ?? "…"}</span>;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-medium whitespace-nowrap text-foreground",
        fondoEtapa[p.etapa],
      )}
    >
      <span aria-hidden className={cn("size-2.5 rounded-full", puntoEtapa[p.etapa])} />
      {etapasRace[p.etapa].nombre}
    </span>
  );
}

// Versión discreta de la etapa: solo el punto de color y el nombre, en letra
// pequeña. Para listas donde la etiqueta completa pesaría demasiado.
export function EtapaPunto(p: { etapa: EtapaRace }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground">
      <span aria-hidden className={cn("size-2 rounded-full", puntoEtapa[p.etapa])} />
      {etapasRace[p.etapa].nombre}
    </span>
  );
}

// Rebanada 7: dónde y qué se publica: la red, el tipo de contenido que hay
// que producir (con el ícono de su tipo, si la pieza ya lo tiene) y la etapa.
// En la muestra también la semana; por mes, la semana va como subtítulo.
export function DondePieza(p: { fila: FilaCalendario; tipo?: FormatoPieza["tipo"]; conSemana?: boolean }) {
  // El tipo puede llegar a medias mientras se genera: entonces, el ícono genérico.
  const Icono = esTipoPieza(p.tipo) ? tiposPieza[p.tipo].Icono : LayoutTemplateIcon;
  return (
    <>
      {p.conSemana ? (
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <CalendarDaysIcon aria-hidden className="size-4 text-muted-foreground" />
          Semana {p.fila.semana}
        </span>
      ) : null}
      <RedSocial canal={p.fila.canal} />
      <span className="inline-flex items-center gap-1.5 font-medium">
        <Icono aria-hidden className="size-4 text-muted-foreground" />
        {p.fila.formato}
      </span>
      <EtapaEtiqueta etapa={p.fila.etapa} />
    </>
  );
}
