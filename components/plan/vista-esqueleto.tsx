import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { Esqueleto, Parcial } from "@/src/servicios/plan";
import { EtapaEtiqueta } from "./etiquetas";

// Vista legible del esqueleto del calendario (RN-47): una fila por pieza,
// sin fechas exactas. Acepta contenido parcial mientras llega. Rebanada 9
// (RN-47): el dolor que ataca cada pieza y su escena.

export function VistaEsqueleto(p: { esqueleto: Parcial<Esqueleto>; fechaInicio: string | null }) {
  const filas = (p.esqueleto.filas ?? []).filter((f) => f !== undefined);
  return (
    <div className="flex flex-col gap-2">
      <p className="text-muted-foreground">
        {filas.length} piezas. La semana 1 empieza en la fecha de inicio de Acción
        {p.fechaInicio ? `: ${p.fechaInicio}` : " (sin definir)"}.
      </p>
      {/* El contenedor de la tabla no recorta: así el encabezado queda fijo al desplazar. */}
      <div className="max-h-[36rem] overflow-auto rounded-lg border [&>[data-slot=table-container]]:overflow-visible">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-muted">
            <TableRow className="hover:bg-transparent">
              <TableHead>Semana</TableHead>
              <TableHead>Etapa</TableHead>
              <TableHead>Pilar</TableHead>
              <TableHead>Buyer persona</TableHead>
              <TableHead>Dolor</TableHead>
              <TableHead>Escena</TableHead>
              <TableHead>Canal</TableHead>
              <TableHead>Formato</TableHead>
              <TableHead>Tema</TableHead>
              <TableHead>Objetivo</TableHead>
              <TableHead>Llamado a la acción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filas.map((f, i) => (
              <TableRow
                key={i}
                // Una línea más marcada al terminar cada semana.
                className={cn(
                  "align-top hover:bg-transparent",
                  filas[i + 1]?.semana !== f.semana ? "border-b-2 border-border" : "border-b-0",
                )}
              >
                <TableCell className="align-top font-semibold tabular-nums">{f.semana}</TableCell>
                <TableCell className="align-top">
                  <EtapaEtiqueta etapa={f.etapa} />
                </TableCell>
                <TableCell className="min-w-28 align-top whitespace-normal">{f.pilar}</TableCell>
                <TableCell className="min-w-32 align-top whitespace-normal">{f.persona}</TableCell>
                <TableCell className="min-w-48 align-top whitespace-normal">{f.dolor}</TableCell>
                <TableCell className="min-w-48 align-top whitespace-normal">{f.escena}</TableCell>
                <TableCell className="align-top">{f.canal}</TableCell>
                <TableCell className="align-top">{f.formato}</TableCell>
                <TableCell className="min-w-56 align-top whitespace-normal">{f.tema}</TableCell>
                <TableCell className="min-w-48 align-top whitespace-normal">{f.objetivo}</TableCell>
                <TableCell className="min-w-40 align-top whitespace-normal">{f.llamadoAccion}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
