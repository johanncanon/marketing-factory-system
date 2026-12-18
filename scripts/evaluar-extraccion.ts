// Evaluación del extractor (docs/v1/guiones/situacion.md, sección 6). Usa la
// API real: gasta y se corre solo con permiso (RN-73).
// Se ejecuta con `npm run evaluar:extraccion`.
import "dotenv/config";
import { readFile } from "node:fs/promises";
import { z } from "zod";
import { cerrarConexion } from "@/src/bd/cliente";
import { buscarOCrearProyecto } from "@/src/bd/proyectos";
import { catalogo } from "@/src/config/catalogo";
import { citaValida, normalizarTexto } from "@/src/dominio/entrevista";
import { esquemaEstadoDato, type DatoNuevo } from "@/src/dominio/tipos";
import { extraerDatos } from "@/src/servicios/entrevista";

const RUTA_CASOS = "src/ia/evaluaciones/extraccion-situacion.json";

const esquemaCasos = z.object({
  umbral: z.object({ minimoQuePasan: z.number().int(), total: z.number().int() }),
  casos: z.array(
    z.object({
      id: z.string(),
      descripcion: z.string(),
      pregunta: z.object({ claves: z.array(z.string()), texto: z.string() }),
      respuesta: z.string(),
      esperado: z.array(
        z.object({ clave: z.string(), estado: esquemaEstadoDato, valor: z.unknown().optional() }),
      ),
      prohibido: z.array(z.string()),
    }),
  ),
});
type Caso = z.infer<typeof esquemaCasos>["casos"][number];

function formatoUsd(microUsd: number): string {
  return `${(microUsd / 1_000_000).toFixed(6)} USD`;
}

// Compara un valor esperado con el extraído según el tipo de la clave.
function valorCoincide(clave: string, esperado: unknown, extraido: unknown): boolean {
  const tipo = catalogo.find((c) => c.clave === clave)?.tipo;
  switch (tipo) {
    case "texto":
      return typeof extraido === "string" && extraido.length > 0;
    case "lista": {
      if (!Array.isArray(esperado) || !Array.isArray(extraido)) return false;
      const elementos = extraido.map((e) => normalizarTexto(String(e)));
      return esperado.every((e) => elementos.some((x) => x.includes(normalizarTexto(String(e)))));
    }
    case "cantidad": {
      const a = esperado as { min: number; max: number | null };
      const b = extraido as { min: number; max: number | null } | null;
      return b !== null && a.min === b.min && a.max === b.max;
    }
    case "opcion":
      return esperado === extraido;
    default:
      return false;
  }
}

// Devuelve la lista de diferencias; vacía si el caso pasa.
function compararCaso(caso: Caso, datos: DatoNuevo[]): string[] {
  const diferencias: string[] = [];
  const porClave = new Map(datos.map((d) => [d.clave, d]));
  for (const e of caso.esperado) {
    const d = porClave.get(e.clave);
    if (!d) {
      diferencias.push(`falta ${e.clave} (${e.estado})`);
    } else if (d.estado !== e.estado) {
      diferencias.push(`${e.clave}: estado ${d.estado}, se esperaba ${e.estado}`);
    } else if (
      e.estado === "RESPONDIDO" &&
      e.valor !== undefined &&
      !valorCoincide(e.clave, e.valor, d.valor)
    ) {
      diferencias.push(
        `${e.clave}: valor ${JSON.stringify(d.valor)}, se esperaba ${JSON.stringify(e.valor)}`,
      );
    }
  }
  for (const clave of caso.prohibido) {
    if (porClave.has(clave)) diferencias.push(`apareció ${clave}, que está prohibida`);
  }
  for (const d of datos) {
    if (!citaValida(d.cita, caso.respuesta)) diferencias.push(`cita inválida en ${d.clave}`);
  }
  return diferencias;
}

async function main() {
  const { umbral, casos } = esquemaCasos.parse(JSON.parse(await readFile(RUTA_CASOS, "utf8")));
  const proyecto = await buscarOCrearProyecto("Evaluación");
  console.log(`Proyecto "${proyecto.nombre}" (${proyecto.id}) · ${casos.length} casos\n`);

  let pasan = 0;
  let costoTotal = 0;
  for (const caso of casos) {
    try {
      const r = await extraerDatos({
        proyectoId: proyecto.id,
        pregunta: caso.pregunta.texto,
        claves: caso.pregunta.claves,
        respuesta: caso.respuesta,
      });
      costoTotal += r.costoMicroUsd;
      // Lo que quedaría guardado: datos válidos, uno por clave (el último).
      const guardados = [...new Map(r.datos.map((d) => [d.clave, d])).values()];
      const diferencias = compararCaso(caso, guardados);
      if (diferencias.length === 0) {
        pasan += 1;
        console.log(`OK     ${caso.id} · ${caso.descripcion}`);
      } else {
        console.log(`FALLA  ${caso.id} · ${caso.descripcion}`);
        for (const d of diferencias) console.log(`         - ${d}`);
        console.log(`         extraído: ${JSON.stringify(guardados)}`);
      }
      if (r.descartados.length > 0) {
        console.log(`         descartados por cita o valor: ${JSON.stringify(r.descartados)}`);
      }
    } catch (error) {
      const mensaje = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
      console.log(`FALLA  ${caso.id} · ${caso.descripcion}\n         - error: ${mensaje}`);
    }
  }

  console.log(
    `\n${pasan} de ${casos.length} pasan (umbral ${umbral.minimoQuePasan}) · costo ${formatoUsd(costoTotal)}`,
  );
  process.exitCode = pasan >= umbral.minimoQuePasan ? 0 : 1;
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => cerrarConexion());
