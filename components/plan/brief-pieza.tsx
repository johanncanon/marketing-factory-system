import {
  FlagIcon,
  HeartCrackIcon,
  LayersIcon,
  MapPinIcon,
  TargetIcon,
  UserRoundIcon,
  type LucideIcon,
} from "lucide-react";
import type { FilaCalendario } from "@/src/servicios/plan";

// Rebanada 7: el porqué de la pieza, tomado de su fila del esqueleto (RN-47):
// para quién, con qué pilar, de qué trata y qué busca. Va arriba de la pieza
// abierta, antes del copy. Rebanada 9 (RN-47): también el dolor que ataca y
// la escena en que la buyer persona lo vive.

function Dato(p: { Icono: LucideIcon; titulo: string; valor: string }) {
  return (
    <div className="flex gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-card text-muted-foreground">
        <p.Icono aria-hidden className="size-4" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm font-semibold text-muted-foreground">{p.titulo}</span>
        <span>{p.valor}</span>
      </div>
    </div>
  );
}

export function BriefPieza(p: { fila: FilaCalendario }) {
  const { fila } = p;
  return (
    <section aria-label="Brief del calendario" className="grid grid-cols-2 gap-x-8 gap-y-4 rounded-lg bg-muted/60 p-4">
      <Dato Icono={UserRoundIcon} titulo="Para quién" valor={fila.persona} />
      <Dato Icono={LayersIcon} titulo="Pilar" valor={fila.pilar} />
      <Dato Icono={HeartCrackIcon} titulo="Dolor" valor={fila.dolor} />
      <Dato Icono={MapPinIcon} titulo="Escena" valor={fila.escena} />
      <Dato Icono={TargetIcon} titulo="Tema" valor={fila.tema} />
      <Dato Icono={FlagIcon} titulo="Objetivo" valor={fila.objetivo} />
    </section>
  );
}
