import type { Embudo, Parcial } from "@/src/servicios/plan";

// Vista legible del embudo con sus indicadores (RN-45 y RN-48). Acepta
// contenido parcial mientras llega.

const nombresEtapa: Record<string, string> = {
  ALCANCE: "Alcance",
  INTERACCION: "Interacción",
  CONVERSION: "Conversión",
  FIDELIZACION: "Fidelización",
};

export function VistaEmbudo({ embudo }: { embudo: Parcial<Embudo> }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b text-xs text-muted-foreground">
          <tr>
            <th className="py-2 pr-3">Etapa</th>
            <th className="py-2 pr-3">Semanas</th>
            <th className="py-2 pr-3">Peso</th>
            <th className="py-2 pr-3">Qué se busca</th>
            <th className="py-2 pr-3">Pilares</th>
            <th className="py-2">Indicador</th>
          </tr>
        </thead>
        <tbody>
          {(embudo.etapas ?? []).map((e, i) => (
            <tr key={i} className="border-b align-top">
              <td className="py-2 pr-3 font-medium">{e?.etapa ? (nombresEtapa[e.etapa] ?? e.etapa) : "…"}</td>
              <td className="py-2 pr-3 whitespace-nowrap">
                {e?.semanaInicio ?? "…"} a {e?.semanaFin ?? "…"}
              </td>
              <td className="py-2 pr-3">{e?.peso !== undefined ? `${e.peso} %` : "…"}</td>
              <td className="py-2 pr-3">{e?.queSeBusca}</td>
              <td className="py-2 pr-3">{(e?.pilares ?? []).filter(Boolean).join(", ")}</td>
              <td className="py-2">
                {e?.indicador ? (
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium">{e.indicador.nombre}</span>
                    {e.indicador.meta ? <span>Meta: {e.indicador.meta}</span> : null}
                    {e.indicador.herramienta ? <span>Herramienta: {e.indicador.herramienta}</span> : null}
                    {e.indicador.frecuenciaRevision ? <span>Revisión: {e.indicador.frecuenciaRevision}</span> : null}
                  </div>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
