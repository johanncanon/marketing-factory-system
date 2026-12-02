import { DownloadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { ModuloExcel, OpcionesExcel } from "@/src/servicios/excel";

// Panel "Descargar Excel" (rebanada 6, RN-62). Formulario GET nativo hacia
// la ruta de descarga: Esencial va siempre; Calendario y Piezas solo se
// pueden marcar si están disponibles. La fecha es opcional y viene
// prellenada si accion.fechaInicio se pudo leer.

const opcionales: { modulo: ModuloExcel; nombre: string }[] = [
  { modulo: "CALENDARIO", nombre: "Calendario" },
  { modulo: "PIEZAS", nombre: "Piezas" },
];

export function DescargarExcel(p: { proyectoId: string; opciones: OpcionesExcel }) {
  const { disponibles, fechaInicio } = p.opciones;
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="text-xl font-semibold">
          <h2>Descargar Excel</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {disponibles.includes("ESENCIAL") ? (
          <form method="get" action={`/api/excel/${p.proyectoId}`}>
            <FieldGroup>
              <FieldSet>
                <FieldLegend variant="label">Módulos</FieldLegend>
                <Field orientation="horizontal" data-disabled>
                  <Checkbox id="modulo-esencial" checked disabled />
                  <FieldLabel htmlFor="modulo-esencial" className="font-normal">
                    Esencial (ficha, buyer personas, embudo y control)
                  </FieldLabel>
                </Field>
                {opcionales.map(({ modulo, nombre }) => {
                  const disponible = disponibles.includes(modulo);
                  const id = `modulo-${modulo.toLowerCase()}`;
                  return (
                    <Field key={modulo} orientation="horizontal" data-disabled={!disponible || undefined}>
                      <Checkbox id={id} name="modulo" value={modulo} disabled={!disponible} />
                      <FieldLabel htmlFor={id} className="font-normal">
                        {nombre}
                        {disponible ? "" : " (no disponible)"}
                      </FieldLabel>
                    </Field>
                  );
                })}
              </FieldSet>
              <Field className="max-w-xs">
                <FieldLabel htmlFor="fecha-excel">Fecha de inicio (opcional)</FieldLabel>
                <Input id="fecha-excel" type="date" name="fecha" defaultValue={fechaInicio ?? ""} />
                <FieldDescription>Si la das, el calendario muestra la fecha de inicio de cada semana.</FieldDescription>
              </Field>
              <div>
                <Button type="submit" size="lg">
                  <DownloadIcon data-icon="inline-start" />
                  Descargar
                </Button>
              </div>
            </FieldGroup>
          </form>
        ) : (
          <p className="text-muted-foreground">Se descarga cuando el embudo esté aprobado.</p>
        )}
      </CardContent>
    </Card>
  );
}
