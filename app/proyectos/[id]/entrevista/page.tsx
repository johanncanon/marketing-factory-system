import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { z } from "zod";
import { Avance } from "@/components/entrevista/avance";
import { Chat } from "@/components/entrevista/chat";
import { PanelConsultor } from "@/components/entrevista/panel-consultor";
import { estadoEntrevista, iniciarEntrevista } from "@/src/servicios/entrevista";
import { obtenerPropositoSituacion } from "@/src/servicios/proposito";
import { obtenerProyecto } from "@/src/servicios/proyectos";

// Pantalla de la entrevista de Situación (rebanada 1b).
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
  const [estado, proposito] = await Promise.all([estadoEntrevista(id), obtenerPropositoSituacion(id)]);
  const ultimaPregunta = estado.mensajes.findLast((m) => m.rol === "ASISTENTE");

  return (
    <>
      <header className="flex flex-col gap-3">
        <h1 className="text-2xl font-semibold">{estado.nombreProyecto} · Situación</h1>
        <Avance temas={estado.temas} />
      </header>
      <Chat
        proyectoId={id}
        mensajes={estado.mensajes.map((m) => ({
          id: m.id,
          rol: m.rol,
          texto: m.texto,
          sugerencias: m.sugerencias,
        }))}
        espera={estado.espera}
        // RN-17: el propósito aparece en el estado en que quedó.
        proposito={proposito ? { texto: proposito.texto, estado: proposito.estado } : null}
      />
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
