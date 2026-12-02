import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { Avance } from "@/components/entrevista/avance";
import { Button } from "@/components/ui/button";
import { Chat } from "@/components/entrevista/chat";
import { PanelConsultor } from "@/components/entrevista/panel-consultor";
import { Proposito } from "@/components/entrevista/proposito";
import { estadoEntrevista, iniciarEntrevista } from "@/src/servicios/entrevista";
import { obtenerProyecto } from "@/src/servicios/proyectos";

// Pantalla de la entrevista (rebanadas 1b y 3): muestra la fase en curso.
export default function PaginaEntrevista({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main id="contenido" className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-10 py-8">
      <Link href="/" className="w-fit text-sm text-muted-foreground underline-offset-4 hover:underline">
        ← Proyectos
      </Link>
      <Suspense fallback={<p className="text-muted-foreground">Cargando…</p>}>
        <Entrevista params={params} />
      </Suspense>
    </main>
  );
}

async function Entrevista({ params }: { params: Promise<{ id: string }> }) {
  // Lee la base de datos en cada petición, nunca al compilar.
  await connection();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  if (!(await obtenerProyecto(id))) notFound();

  // RN-14: la primera pregunta es fija y no usa IA; solo se crea una vez.
  await iniciarEntrevista(id);
  // RN-24: todo sale de la base de datos, así se retoma donde quedó.
  const estado = await estadoEntrevista(id);
  const ultimaPregunta = estado.mensajes.findLast((m) => m.rol === "ASISTENTE");

  return (
    // Rebanada 7: desde 1280 px, la conversación a la izquierda y, fija a la
    // derecha, el avance (siempre visible, RN-06) y el panel del consultor.
    <div className="grid grid-cols-[minmax(0,1fr)_22rem] items-start gap-10">
      <div className="flex min-w-0 flex-col gap-6">
        <header className="flex flex-col gap-1">
          <p className="text-muted-foreground">{estado.nombreProyecto}</p>
          <h1 className="text-3xl font-bold">{estado.nombreFase}</h1>
        </header>
        <Chat
          // Al cambiar de fase, el chat empieza limpio.
          key={estado.fase}
          proyectoId={id}
          fase={estado.fase}
          nombreFase={estado.nombreFase}
          mensajes={estado.mensajes.map((m) => ({
            id: m.id,
            rol: m.rol,
            texto: m.texto,
            sugerencias: m.sugerencias,
          }))}
          espera={estado.espera}
          // RN-17: el propósito aparece en el estado en que quedó.
          proposito={estado.proposito}
          continuarCon={estado.continuarCon}
          completa={estado.completa}
        />
        {/* RN-25: una fase confirmada se corrige editando su propósito. */}
        {estado.anteriores.length > 0 ? (
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-semibold">Fases anteriores</h2>
            {estado.anteriores.map((a) => (
              <Proposito
                key={a.fase}
                proyectoId={id}
                fase={a.fase}
                nombreFase={a.nombreFase}
                inicial={{ texto: a.texto, estado: a.estado }}
                redactarAlMontar={false}
              />
            ))}
          </section>
        ) : null}
      </div>
      <aside className="sticky top-6 flex max-h-[calc(100vh-3rem)] flex-col gap-4 overflow-y-auto">
        {/* RN-25: avance por fases. RN-06: avance por temas. */}
        <Avance numeroFase={estado.numeroFase} totalFases={estado.totalFases} temas={estado.temas} />
        {/* RN-42: con la entrevista completa, arranca la Fase 2. */}
        {estado.completa ? (
          <Button asChild size="lg">
            <Link href={`/proyectos/${id}/plan`}>Ir al plan</Link>
          </Button>
        ) : null}
        <PanelConsultor
          proyectoId={id}
          vigentes={estado.vigentes}
          noAplican={estado.noAplican}
          avisos={estado.espera === "RESPUESTA" ? (ultimaPregunta?.avisos ?? []) : []}
          sinExtraer={estado.sinExtraer}
          gastadoMicroUsd={estado.gastadoMicroUsd}
          topeMicroUsd={estado.topeMicroUsd}
          avisoGasto={estado.avisoGasto}
        />
      </aside>
    </div>
  );
}
