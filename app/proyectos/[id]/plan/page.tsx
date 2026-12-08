import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { Capa } from "@/components/plan/capa";
import { DescargarExcel } from "@/components/plan/descargar-excel";
import { EstadoCapa } from "@/components/plan/etiquetas";
import { Piezas } from "@/components/plan/piezas";
import { TramosCalendario } from "@/components/plan/tramos-calendario";
import { Card } from "@/components/ui/card";
import { opcionesExcel } from "@/src/servicios/excel";
import { estadoPlan } from "@/src/servicios/plan";
import { obtenerProyecto } from "@/src/servicios/proyectos";

// Fase 2 (rebanadas 4 y 5): las 5 capas en orden, cada una con su estado y
// sus botones (RN-41 a RN-44 y RN-49), y debajo las piezas por mes (RN-50).
export default function PaginaPlan({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main id="contenido" className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-10 py-8">
      <Suspense fallback={<p className="text-muted-foreground">Cargando…</p>}>
        <Plan params={params} />
      </Suspense>
    </main>
  );
}

async function Plan({ params }: { params: Promise<{ id: string }> }) {
  // Lee la base de datos en cada petición, nunca al compilar.
  await connection();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  if (!(await obtenerProyecto(id))) notFound();

  const [estado, opciones] = await Promise.all([estadoPlan(id), opcionesExcel(id)]);
  // RN-42: la Fase 2 arranca cuando la entrevista está completa.
  if (!estado.entrevistaCompleta) redirect(`/proyectos/${id}/entrevista`);

  return (
    <>
      <nav className="flex gap-4 text-sm text-muted-foreground">
        <Link href="/" className="underline-offset-4 hover:underline">
          ← Proyectos
        </Link>
        <Link href={`/proyectos/${id}/entrevista`} className="underline-offset-4 hover:underline">
          Entrevista
        </Link>
      </nav>
      <header className="flex flex-col gap-1">
        <p className="text-muted-foreground">{estado.nombreProyecto}</p>
        <h1 className="text-3xl font-bold">Plan</h1>
        <p className="text-muted-foreground">Cada capa se aprueba antes de generar la siguiente.</p>
      </header>
      {/* Rebanada 7: el estado de las 5 capas, de un vistazo; cada una lleva a su capa. */}
      <Card className="py-0">
        <ol className="grid grid-cols-5 divide-x">
          {estado.capas.map((capa, i) => (
            <li key={capa.capa}>
              <a
                href={`#capa-${capa.capa}`}
                className="flex h-full flex-col gap-2 px-4 py-3 outline-none hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="font-semibold">
                  {i + 1}. {capa.nombre}
                </span>
                <EstadoCapa estado={capa.estado} />
              </a>
            </li>
          ))}
        </ol>
      </Card>
      {estado.capas.map((capa, i) =>
        // RN-66: el calendario se genera y se aprueba por tramos (una etapa cada uno).
        capa.capa === "ESQUELETO" ? (
          <TramosCalendario
            key={capa.capa}
            proyectoId={id}
            numero={i + 1}
            capa={capa}
            tramos={estado.tramos}
            fechaInicio={estado.fechaInicio}
          />
        ) : (
          <Capa
            key={capa.capa}
            proyectoId={id}
            numero={i + 1}
            capa={capa}
            fechaInicio={estado.fechaInicio}
            filas={estado.filas}
          />
        ),
      )}
      <Piezas proyectoId={id} meses={estado.meses} puedeRedactar={estado.puedeRedactar} />
      {/* Rebanada 6, RN-62: descarga del plan en Excel por módulos. */}
      <DescargarExcel proyectoId={id} opciones={opciones} />
    </>
  );
}
