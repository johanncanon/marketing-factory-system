import type { EstadoTema } from "@/src/servicios/entrevista";

const marca: Record<EstadoTema, string> = {
  CUBIERTO: "✓",
  A_MEDIAS: "◐",
  PENDIENTE: "○",
};

// RN-06: el avance siempre visible. Cuenta solo los temas cubiertos; los que
// quedaron a medias se marcan aparte (RN-16).
export function Avance(p: { temas: { id: string; nombreVisible: string; estado: EstadoTema }[] }) {
  const cubiertos = p.temas.filter((t) => t.estado === "CUBIERTO").length;
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium">
        {cubiertos} de {p.temas.length} temas
      </p>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        {p.temas.map((t) => (
          <li key={t.id} className={t.estado === "CUBIERTO" ? "text-foreground" : undefined}>
            {marca[t.estado]} {t.nombreVisible}
            {t.estado === "A_MEDIAS" ? " (a medias)" : ""}
          </li>
        ))}
      </ul>
    </div>
  );
}
