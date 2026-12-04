import type { Ficha, Parcial } from "@/src/servicios/plan";

// Vista legible de la ficha (RN-42). Acepta contenido parcial mientras llega.
// Rebanada 9 (RN-64): los dolores de los clientes, la base de las buyer
// personas, van antes de las demás listas.

function Lista({ titulo, elementos }: { titulo: string; elementos?: (string | undefined)[] }) {
  const visibles = (elementos ?? []).filter((e): e is string => Boolean(e));
  return (
    <div className="flex flex-col gap-1">
      <h3 className="font-semibold">{titulo}</h3>
      {visibles.length ? (
        <ul className="flex list-disc flex-col gap-1 pl-5 marker:text-muted-foreground">
          {visibles.map((e, i) => (
            <li key={i}>{e}</li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">Nada.</p>
      )}
    </div>
  );
}

export function VistaFicha({ ficha }: { ficha: Parcial<Ficha> }) {
  const s = ficha.secciones ?? {};
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-x-8 gap-y-6 md:grid-cols-2">
        <Lista titulo="Situación" elementos={s.situacion} />
        <Lista titulo="Objetivos" elementos={s.objetivos} />
        <Lista titulo="Estrategia" elementos={s.estrategia} />
        <Lista titulo="Táctica" elementos={s.tactica} />
        <Lista titulo="Acción" elementos={s.accion} />
        <Lista titulo="Control" elementos={s.control} />
      </div>
      <div className="border-t pt-6">
        <Lista titulo="Dolores de los clientes" elementos={ficha.dolores} />
      </div>
      <div className="grid gap-x-8 gap-y-6 border-t pt-6 md:grid-cols-2">
        <Lista titulo="Supuestos" elementos={ficha.supuestos} />
        <Lista titulo="Pendientes" elementos={ficha.pendientes} />
      </div>
      <div className="grid gap-x-8 gap-y-6 border-t pt-6 md:grid-cols-3">
        <Lista titulo="Pilares" elementos={ficha.pilares} />
        <Lista titulo="Canales" elementos={ficha.canales} />
        <Lista titulo="Formatos" elementos={ficha.formatos} />
      </div>
    </div>
  );
}
