import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { crearProyectoAccion } from "@/app/acciones/proyectos";
import { listarProyectos } from "@/src/servicios/proyectos";

export default function Inicio() {
  return (
    <main className="mx-auto w-full max-w-2xl p-8">
      <h1 className="mb-6 text-2xl font-semibold">Proyectos</h1>

      <form action={crearProyectoAccion} className="mb-8 flex gap-2">
        <label htmlFor="nombre" className="sr-only">
          Nombre del proyecto
        </label>
        <input
          id="nombre"
          name="nombre"
          required
          maxLength={200}
          placeholder="Nombre del proyecto"
          className="flex-1 rounded border border-gray-300 px-3 py-2"
        />
        <label htmlFor="trato" className="sr-only">
          Trato con el dueño
        </label>
        {/* RN-05: usted por defecto. */}
        <select
          id="trato"
          name="trato"
          defaultValue="USTED"
          className="rounded border border-gray-300 px-2 py-2"
        >
          <option value="USTED">Usted</option>
          <option value="TU">Tú</option>
        </select>
        <button
          type="submit"
          className="rounded bg-gray-900 px-4 py-2 text-white hover:bg-gray-700"
        >
          Crear proyecto
        </button>
      </form>

      <Suspense fallback={<p className="text-gray-500">Cargando…</p>}>
        <ListaProyectos />
      </Suspense>
    </main>
  );
}

async function ListaProyectos() {
  // Lee la base de datos en cada petición, nunca al compilar.
  await connection();
  const proyectos = await listarProyectos();

  if (proyectos.length === 0) {
    return <p className="text-gray-500">Todavía no hay proyectos.</p>;
  }

  return (
    <ul className="divide-y divide-gray-200 rounded border border-gray-200">
      {proyectos.map((proyecto) => (
        <li key={proyecto.id} className="flex justify-between px-4 py-3">
          <Link href={`/proyectos/${proyecto.id}/entrevista`} className="hover:underline">
            {proyecto.nombre}
          </Link>
          <span className="text-sm text-gray-500">
            {proyecto.creadoEn.toLocaleDateString("es")}
          </span>
        </li>
      ))}
    </ul>
  );
}
