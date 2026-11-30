import type { Esqueleto, Parcial } from "@/src/servicios/plan";

// Vista legible del esqueleto del calendario (RN-47): una fila por pieza,
// sin fechas exactas. Acepta contenido parcial mientras llega.

export function VistaEsqueleto(p: { esqueleto: Parcial<Esqueleto>; fechaInicio: string | null }) {
  const filas = (p.esqueleto.filas ?? []).filter((f) => f !== undefined);
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted-foreground">
        {filas.length} piezas. La semana 1 empieza en la fecha de inicio de Acción
        {p.fechaInicio ? `: ${p.fechaInicio}` : " (sin definir)"}.
      </p>
      <div className="max-h-[32rem] overflow-auto">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 border-b bg-background text-xs text-muted-foreground">
            <tr>
              <th className="py-2 pr-3">Semana</th>
              <th className="py-2 pr-3">Etapa</th>
              <th className="py-2 pr-3">Pilar</th>
              <th className="py-2 pr-3">Persona</th>
              <th className="py-2 pr-3">Canal</th>
              <th className="py-2 pr-3">Formato</th>
              <th className="py-2 pr-3">Tema</th>
              <th className="py-2 pr-3">Objetivo</th>
              <th className="py-2">Llamado a la acción</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((f, i) => (
              <tr
                key={i}
                // Una línea más marcada al empezar cada semana.
                className={`align-top ${filas[i + 1]?.semana !== f.semana ? "border-b" : ""}`}
              >
                <td className="py-1.5 pr-3">{f.semana}</td>
                <td className="py-1.5 pr-3">{f.etapa}</td>
                <td className="py-1.5 pr-3">{f.pilar}</td>
                <td className="py-1.5 pr-3">{f.persona}</td>
                <td className="py-1.5 pr-3">{f.canal}</td>
                <td className="py-1.5 pr-3">{f.formato}</td>
                <td className="py-1.5 pr-3">{f.tema}</td>
                <td className="py-1.5 pr-3">{f.objetivo}</td>
                <td className="py-1.5">{f.llamadoAccion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
