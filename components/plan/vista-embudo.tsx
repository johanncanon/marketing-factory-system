import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { etapasRace } from "@/src/config/etapas-race";
import type { AvisoQueSeBusca, Embudo, Parcial } from "@/src/servicios/plan";
import { EtapaEtiqueta } from "./etiquetas";
import { QueSeBusca } from "./que-se-busca";

// Vista legible del embudo con sus indicadores (RN-45 y RN-48). Acepta
// contenido parcial mientras llega. Rebanada 8: "qué se busca" va por partes,
// con avisos de tono de guion (RN-59) y edición en borrador (RN-44).
// Rebanada 9 (RN-64): los dolores que ataca cada etapa, antes de sus pilares.

export function VistaEmbudo({
  embudo,
  avisos = [],
  edicion = null,
}: {
  embudo: Parcial<Embudo>;
  avisos?: AvisoQueSeBusca[];
  edicion?: { proyectoId: string } | null;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Etapa</TableHead>
          <TableHead>Semanas</TableHead>
          <TableHead>Peso</TableHead>
          <TableHead>Qué se busca</TableHead>
          <TableHead>Dolores que ataca</TableHead>
          <TableHead>Pilares</TableHead>
          <TableHead>Indicador</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {(embudo.etapas ?? []).map((e, i) => (
          <TableRow key={i} className="align-top hover:bg-transparent">
            <TableCell className="w-40 min-w-40 py-3 align-top whitespace-normal">
              <div className="flex flex-col items-start gap-1.5">
                <EtapaEtiqueta etapa={e?.etapa} />
                {/* RN-45: lo que hace la etapa en RACE, igual en todo proyecto. Mientras
                    llega, la etapa puede venir a medias ("ALCAN"): solo se usa si ya es una conocida. */}
                {e?.etapa && Object.hasOwn(etapasRace, e.etapa) ? (
                  <span className="text-xs text-muted-foreground">{etapasRace[e.etapa].funcion}</span>
                ) : null}
              </div>
            </TableCell>
            <TableCell className="py-3 align-top tabular-nums">
              {e?.semanaInicio ?? "…"} a {e?.semanaFin ?? "…"}
            </TableCell>
            <TableCell className="py-3 align-top tabular-nums">{e?.peso !== undefined ? `${e.peso} %` : "…"}</TableCell>
            <TableCell className="min-w-80 py-3 align-top whitespace-normal">
              <QueSeBusca
                etapa={e?.etapa}
                partes={e?.queSeBusca}
                avisos={avisos.filter((a) => a.etapa === e?.etapa).map((a) => a.campo)}
                edicion={edicion}
              />
            </TableCell>
            <TableCell className="min-w-56 py-3 align-top whitespace-normal">
              <ul className="flex list-disc flex-col gap-1 pl-4 marker:text-muted-foreground">
                {(e?.dolores ?? []).filter(Boolean).map((d, j) => (
                  <li key={j}>{d}</li>
                ))}
              </ul>
            </TableCell>
            <TableCell className="min-w-36 py-3 align-top whitespace-normal">
              {(e?.pilares ?? []).filter(Boolean).join(", ")}
            </TableCell>
            <TableCell className="min-w-56 py-3 align-top whitespace-normal">
              {e?.indicador ? (
                <div className="flex flex-col gap-0.5">
                  <span className="font-semibold">{e.indicador.nombre}</span>
                  {e.indicador.meta ? <span>Meta: {e.indicador.meta}</span> : null}
                  {e.indicador.herramienta ? <span>Herramienta: {e.indicador.herramienta}</span> : null}
                  {e.indicador.frecuenciaRevision ? <span>Revisión: {e.indicador.frecuenciaRevision}</span> : null}
                </div>
              ) : null}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
