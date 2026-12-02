import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Embudo, Parcial } from "@/src/servicios/plan";
import { EtapaEtiqueta } from "./etiquetas";

// Vista legible del embudo con sus indicadores (RN-45 y RN-48). Acepta
// contenido parcial mientras llega.

export function VistaEmbudo({ embudo }: { embudo: Parcial<Embudo> }) {
  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Etapa</TableHead>
          <TableHead>Semanas</TableHead>
          <TableHead>Peso</TableHead>
          <TableHead>Qué se busca</TableHead>
          <TableHead>Pilares</TableHead>
          <TableHead>Indicador</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {(embudo.etapas ?? []).map((e, i) => (
          <TableRow key={i} className="align-top hover:bg-transparent">
            <TableCell className="py-3 align-top">
              <EtapaEtiqueta etapa={e?.etapa} />
            </TableCell>
            <TableCell className="py-3 align-top tabular-nums">
              {e?.semanaInicio ?? "…"} a {e?.semanaFin ?? "…"}
            </TableCell>
            <TableCell className="py-3 align-top tabular-nums">{e?.peso !== undefined ? `${e.peso} %` : "…"}</TableCell>
            <TableCell className="min-w-72 py-3 align-top whitespace-normal">{e?.queSeBusca}</TableCell>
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
