import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { Capa } from "@/components/plan/capa";
import { DescargarExcel } from "@/components/plan/descargar-excel";
import { Piezas } from "@/components/plan/piezas";
import { opcionesExcel } from "@/src/servicios/excel";
import { estadoPlan } from "@/src/servicios/plan";
import { obtenerProyecto } from "@/src/servicios/proyectos";

// Fase 2 (rebanadas 4 y 5): las 5 capas en orden, cada una con su estado y
// sus botones (RN-41 a RN-44 y RN-49), y debajo las piezas por mes (RN-50).
export default function PaginaPlan({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-8">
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
        <Link href="/" className="hover:underline">
          ← Proyectos
        </Link>
        <Link href={`/proyectos/${id}/entrevista`} className="hover:underline">
          Entrevista
        </Link>
      </nav>
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">{estado.nombreProyecto} · Plan</h1>
        <p className="text-sm text-muted-foreground">
          Cada capa se aprueba antes de generar la siguiente.
        </p>
      </header>
      {estado.capas.map((capa, i) => (
        <Capa
          key={capa.capa}
          proyectoId={id}
          numero={i + 1}
          capa={capa}
          fechaInicio={estado.fechaInicio}
          filas={estado.filas}
        />
      ))}
      <Piezas proyectoId={id} meses={estado.meses} puedeRedactar={estado.puedeRedactar} />
      {/* Rebanada 6, RN-62: descarga del plan en Excel por módulos. */}
      <DescargarExcel proyectoId={id} opciones={opciones} />
    </>
  );
}
