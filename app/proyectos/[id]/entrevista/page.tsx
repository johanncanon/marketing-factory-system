import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { Avance } from "@/components/entrevista/avance";
import { Chat } from "@/components/entrevista/chat";
import { PanelConsultor } from "@/components/entrevista/panel-consultor";
import { Proposito } from "@/components/entrevista/proposito";
import { estadoEntrevista, iniciarEntrevista } from "@/src/servicios/entrevista";
import { obtenerProyecto } from "@/src/servicios/proyectos";

// Pantalla de la entrevista (rebanadas 1b y 3): muestra la fase en curso.
export default function PaginaEntrevista({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-8">
      <Link href="/" className="text-sm text-muted-foreground hover:underline">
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
    <>
      <header className="flex flex-col gap-3">
        <h1 className="text-2xl font-semibold">
          {estado.nombreProyecto} · {estado.nombreFase}
        </h1>
        {/* RN-25: avance por fases. */}
        <p className="text-sm text-muted-foreground">
          Fase {estado.numeroFase} de {estado.totalFases}
        </p>
        <Avance temas={estado.temas} />
        {/* RN-42: con la entrevista completa, arranca la Fase 2. */}
        {estado.completa ? (
          <Link
            href={`/proyectos/${id}/plan`}
            className="self-start rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Ir al plan →
          </Link>
        ) : null}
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
          <h2 className="font-medium">Fases anteriores</h2>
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
    </>
  );
}
