"use client";

import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { textoTipo } from "@/src/config/calendario";
import { formulas, intenciones, textoIntencion } from "@/src/config/intencion";
import type { FilaCalendario, Parcial } from "@/src/servicios/plan";
import { esTipoPieza } from "./formato-pieza";
import { RedSocial } from "./red-social";

// Vista del calendario (RN-47 y RN-61): una fila por publicación, con las
// columnas de la hoja Calendario del Excel, cada dato en su columna. La etapa
// no se repite: ya está en el título del tramo. Una sola cosa destaca en cada
// fila, el tema; lo demás va más pequeño o en gris. Los textos van completos.
// El brief del redactor (escena y objetivo) no se muestra aquí: se ve junto a
// cada pieza. El N° y el día los pone el código al guardar: mientras el tramo
// llega en streaming, se ven como "…".

type FilaVista = Parcial<FilaCalendario> & { numero?: number; dia?: string };

// Columnas, en el orden del Excel, con su ancho.
const COLUMNAS = [
  { titulo: "N°", ancho: "w-[3%]" },
  { titulo: "Día", ancho: "w-[7%]" },
  { titulo: "Red", ancho: "w-[9%]" },
  { titulo: "Tipo", ancho: "w-[10%]" },
  { titulo: "Intención", ancho: "w-[8%]" },
  { titulo: "Fórmula", ancho: "w-[5%]" },
  { titulo: "Pilar", ancho: "w-[8%]" },
  { titulo: "Buyer persona", ancho: "w-[12%]" },
  { titulo: "Dolor", ancho: "w-[15%]" },
  { titulo: "Tema", ancho: "w-[14%]" },
  { titulo: "CTA", ancho: "w-[9%]" },
];

// Mientras llega, un valor puede venir a medias ("ED" antes de "EDUCAR"):
// solo se explica si ya es uno conocido.
const esIntencion = (v: string | undefined): v is keyof typeof intenciones =>
  v !== undefined && Object.hasOwn(intenciones, v);
const esFormula = (v: string | undefined): v is keyof typeof formulas => v !== undefined && Object.hasOwn(formulas, v);

const mayuscula = (texto: string) => texto.charAt(0).toLocaleUpperCase("es") + texto.slice(1);

// RN-67: intención o fórmula con su explicación al pasar el mouse. No es
// parada del teclado: la guía de arriba explica lo mismo.
function EtiquetaExplicada(p: { texto: string | undefined; explicacion: string | null }) {
  if (!p.texto) return null;
  const etiqueta = (
    <Badge variant="secondary" className="font-medium">
      {p.texto}
    </Badge>
  );
  if (!p.explicacion) return etiqueta;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{etiqueta}</TooltipTrigger>
      <TooltipContent side="top">{p.explicacion}</TooltipContent>
    </Tooltip>
  );
}

// El tipo con el formato de la ficha, igual que en el Excel. Sin ícono: el
// texto ya lo dice y el ancho se aprovecha mejor.
const tipoConFormato = (f: FilaVista) => (esTipoPieza(f.tipo) ? textoTipo(f.tipo, f.formato ?? "") : (f.formato ?? ""));

// Celda de texto: 13 px y altura de línea de 20 px; parte solo entre palabras.
const celda = "px-3 py-3 align-top text-[13px] leading-5 whitespace-normal break-words";

export function VistaEsqueleto(p: {
  esqueleto: { filas?: (FilaVista | undefined)[] };
  fechaInicio: string | null;
  // Nombre del panel para lectores de pantalla (ej.: "Calendario de Alcance").
  etiqueta?: string;
}) {
  const filas = (p.esqueleto.filas ?? []).filter((f) => f !== undefined);
  // La fecha de Acción es texto del dueño: sin su punto final, para no repetirlo.
  const inicio = p.fechaInicio?.trim().replace(/[.\s]+$/, "");

  return (
    <TooltipProvider delayDuration={150}>
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">
          La semana 1 empieza en la fecha de inicio de Acción{inicio ? `: ${inicio}` : " (sin definir)"}.
        </p>
        {/* Panel fijo: con la cabecera del tramo arriba de la pantalla, el tramo
            abierto (cabecera, avisos, esta línea y el panel) cabe entero; 13 rem es
            lo que ocupan esas piezas. Nunca baja de 24 rem en pantallas bajas. Se
            desplaza por dentro (también de lado en pantallas angostas), con el
            encabezado fijo, así un tramo largo no alarga la página. Con foco, se
            desplaza con las flechas. El contenedor interno de la tabla no recorta,
            para que el encabezado quede fijo respecto del panel. */}
        <div
          role="region"
          aria-label={p.etiqueta ?? "Calendario"}
          tabIndex={0}
          className="max-h-[max(24rem,calc(100dvh-13rem))] overflow-auto rounded-lg border focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&>[data-slot=table-container]]:overflow-visible"
        >
          <Table className="min-w-[70rem] table-fixed">
            <colgroup>
              {COLUMNAS.map((c) => (
                <col key={c.titulo} className={c.ancho} />
              ))}
            </colgroup>
            <TableHeader className="sticky top-0 z-10 bg-muted">
              <TableRow className="hover:bg-transparent">
                {COLUMNAS.map((c) => (
                  <TableHead key={c.titulo} className="h-10 px-3 text-xs font-medium text-muted-foreground">
                    {c.titulo}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filas.map((f, i) => {
                // Un borde más marcado al terminar cada semana.
                const finDeSemana = filas[i + 1]?.semana !== f.semana;
                return (
                  <TableRow
                    key={i}
                    className={cn("hover:bg-muted/40", finDeSemana ? "border-b-2 border-border" : "border-b border-border/50")}
                  >
                    <TableCell className={cn(celda, "pr-1 font-semibold tabular-nums")}>{f.numero ?? "…"}</TableCell>
                    <TableCell className={cn(celda, "break-normal whitespace-nowrap tabular-nums")}>{f.dia ?? "…"}</TableCell>
                    <TableCell className={celda}>
                      {f.canal ? <RedSocial canal={f.canal} className="font-medium" /> : null}
                    </TableCell>
                    <TableCell className={cn(celda, "text-muted-foreground")}>{tipoConFormato(f)}</TableCell>
                    <TableCell className={celda}>
                      <EtiquetaExplicada
                        texto={esIntencion(f.intencion) ? intenciones[f.intencion].nombre : f.intencion}
                        explicacion={esIntencion(f.intencion) ? textoIntencion(f.intencion) : null}
                      />
                    </TableCell>
                    <TableCell className={celda}>
                      <EtiquetaExplicada
                        texto={esFormula(f.formula) ? formulas[f.formula].nombre : f.formula}
                        explicacion={esFormula(f.formula) ? `${mayuscula(formulas[f.formula].pasos)}.` : null}
                      />
                    </TableCell>
                    <TableCell className={cn(celda, "text-muted-foreground")}>{f.pilar}</TableCell>
                    <TableCell className={celda}>{f.persona}</TableCell>
                    <TableCell className={celda}>{f.dolor}</TableCell>
                    <TableCell className={cn(celda, "text-sm font-medium text-pretty")}>{f.tema}</TableCell>
                    <TableCell className={cn(celda, "text-muted-foreground")}>{f.llamadoAccion}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </TooltipProvider>
  );
}
