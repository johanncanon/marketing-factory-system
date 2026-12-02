import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { crearProyectoAccion } from "@/app/acciones/proyectos";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listarProyectos } from "@/src/servicios/proyectos";

export default function Inicio() {
  return (
    <main id="contenido" className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-10 py-10">
      <h1 className="text-3xl font-bold">Proyectos</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            <h2>Nuevo proyecto</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form action={crearProyectoAccion} className="flex items-end gap-3">
            <Field className="flex-1">
              <FieldLabel htmlFor="nombre">Nombre del proyecto</FieldLabel>
              <Input id="nombre" name="nombre" required maxLength={200} placeholder="Ej.: Ferretería El Tornillo…" autoComplete="off" />
            </Field>
            <Field className="w-44">
              <FieldLabel htmlFor="trato">Trato con el dueño</FieldLabel>
              {/* RN-05: usted por defecto. */}
              <Select name="trato" defaultValue="USTED">
                <SelectTrigger id="trato" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="USTED">Usted</SelectItem>
                    <SelectItem value="TU">Tú</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Button type="submit">Crear proyecto</Button>
          </form>
        </CardContent>
      </Card>

      <Suspense fallback={<p className="text-muted-foreground">Cargando…</p>}>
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
    return <p className="text-muted-foreground">Todavía no hay proyectos.</p>;
  }

  return (
    <Card className="py-0">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="px-4">Proyecto</TableHead>
            <TableHead className="w-40 px-4 text-right">Creado</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {proyectos.map((proyecto) => (
            <TableRow key={proyecto.id}>
              <TableCell className="px-4 py-3 text-base">
                <Link
                  href={`/proyectos/${proyecto.id}/entrevista`}
                  className="font-medium underline-offset-4 hover:underline focus-visible:underline"
                >
                  {proyecto.nombre}
                </Link>
              </TableCell>
              <TableCell className="px-4 py-3 text-right text-muted-foreground tabular-nums">
                {proyecto.creadoEn.toLocaleDateString("es")}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
