import { CircleCheckIcon, CircleDashedIcon, CircleIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { EstadoTema } from "@/src/servicios/entrevista";

const icono = {
  CUBIERTO: CircleCheckIcon,
  A_MEDIAS: CircleDashedIcon,
  PENDIENTE: CircleIcon,
} satisfies Record<EstadoTema, unknown>;

// RN-06: el avance siempre visible. Cuenta solo los temas cubiertos; los que
// quedaron a medias se marcan aparte (RN-16). RN-25: avance por fases.
export function Avance(p: {
  numeroFase: number;
  totalFases: number;
  temas: { id: string; nombreVisible: string; estado: EstadoTema }[];
}) {
  const cubiertos = p.temas.filter((t) => t.estado === "CUBIERTO").length;
  return (
    <Card>
      <CardHeader className="gap-2">
        <p className="text-sm text-muted-foreground">
          Fase {p.numeroFase} de {p.totalFases}
        </p>
        {/* Una marca por fase: las anteriores y la actual, rellenas. */}
        <div className="flex gap-1" aria-hidden>
          {Array.from({ length: p.totalFases }, (_, i) => (
            <span key={i} className={cn("h-1.5 flex-1 rounded-full", i < p.numeroFase ? "bg-primary" : "bg-muted")} />
          ))}
        </div>
        <CardTitle className="pt-2 text-2xl font-bold tabular-nums">
          {cubiertos} de {p.temas.length} temas
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="flex flex-col gap-2">
          {p.temas.map((t) => {
            const Icono = icono[t.estado];
            return (
              <li
                key={t.id}
                className={cn(
                  "flex items-center gap-2",
                  t.estado === "PENDIENTE" ? "text-muted-foreground" : "text-foreground",
                )}
              >
                <Icono
                  aria-hidden
                  className={cn(
                    "size-4.5 shrink-0",
                    t.estado === "CUBIERTO" && "text-estado-bien",
                    t.estado === "A_MEDIAS" && "text-estado-pendiente",
                  )}
                />
                <span>
                  {t.nombreVisible}
                  {t.estado === "A_MEDIAS" ? " (a medias)" : ""}
                  {t.estado === "CUBIERTO" ? <span className="sr-only"> (cubierto)</span> : null}
                </span>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
