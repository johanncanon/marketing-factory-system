import { Button } from "@/components/ui/button";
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
    <section className="flex flex-col gap-3 rounded-lg border p-4">
      <h2 className="text-lg font-semibold">Descargar Excel</h2>
      {disponibles.includes("ESENCIAL") ? (
        <form method="get" action={`/api/excel/${p.proyectoId}`} className="flex flex-col gap-3 text-sm">
          <fieldset className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked disabled readOnly />
              Esencial (ficha, buyer personas, embudo y control)
            </label>
            {opcionales.map(({ modulo, nombre }) => {
              const disponible = disponibles.includes(modulo);
              return (
                <label
                  key={modulo}
                  className={`flex items-center gap-2 ${disponible ? "" : "text-muted-foreground"}`}
                >
                  <input type="checkbox" name="modulo" value={modulo} disabled={!disponible} />
                  {nombre}
                  {disponible ? "" : " (no disponible)"}
                </label>
              );
            })}
          </fieldset>
          <label className="flex flex-wrap items-center gap-2">
            Fecha de inicio (opcional):
            <input
              type="date"
              name="fecha"
              defaultValue={fechaInicio ?? ""}
              className="rounded border px-2 py-1"
            />
            <span className="text-xs text-muted-foreground">
              Si la das, el calendario muestra la fecha de inicio de cada semana.
            </span>
          </label>
          <div>
            <Button type="submit">Descargar</Button>
          </div>
        </form>
      ) : (
        <p className="text-sm text-muted-foreground">Se descarga cuando el embudo esté aprobado.</p>
      )}
    </section>
  );
}
