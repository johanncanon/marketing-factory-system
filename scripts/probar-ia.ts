// RT-14: prueba real y mínima de cada modelo. Cuesta centavos: pide permiso
// antes de correrla. Se ejecuta con `npm run probar:ia`.
import "dotenv/config";
import { z } from "zod";
import { cerrarConexion } from "@/src/bd/cliente";
import { buscarOCrearProyecto } from "@/src/bd/proyectos";
import { generarEstructurado, transmitirTexto, type ConsumoIa } from "@/src/ia/puerta";
import type { IdTarea } from "@/src/ia/tareas";

const VERSION_PROMPT = "probar-ia@1";

const modelos: { nombre: string; tarea: IdTarea }[] = [
  { nombre: "Haiku 5.5", tarea: "prueba.haiku" },
  { nombre: "Sonnet 5.5", tarea: "prueba.sonnet" },
  { nombre: "Opus 5.5", tarea: "prueba.opus" },
];

const esquemaMinimo = z.object({ saludo: z.string() });

function formatoUsd(microUsd: number): string {
  return `${(microUsd / 1_000_000).toFixed(6)} USD`;
}

function formatoConsumo(c: ConsumoIa): string {
  return (
    `entrada ${c.entrada}, salida ${c.salida}, ` +
    `escritura caché ${c.escrituraCache}, lectura caché ${c.lecturaCache} · ` +
    formatoUsd(c.costoMicroUsd)
  );
}

async function main() {
  const proyecto = await buscarOCrearProyecto("Prueba de IA");
  console.log(`Proyecto "${proyecto.nombre}" (${proyecto.id})\n`);

  let correctas = 0;
  let total = 0;
  let costoTotal = 0;

  async function probar(etiqueta: string, llamada: () => Promise<ConsumoIa>) {
    total += 1;
    try {
      const consumo = await llamada();
      correctas += 1;
      costoTotal += consumo.costoMicroUsd;
      console.log(`OK     ${etiqueta}: ${formatoConsumo(consumo)}`);
    } catch (error) {
      const mensaje = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
      console.log(`FALLA  ${etiqueta}: ${mensaje}`);
    }
  }

  const comun = {
    proyectoId: proyecto.id,
    versionPrompt: VERSION_PROMPT,
    sistema: { estable: "Eres una prueba técnica. Responde en una sola línea, en español." },
  };

  for (const { nombre, tarea } of modelos) {
    await probar(`${nombre} · texto en streaming`, async () => {
      const { flujo, resultado } = await transmitirTexto({
        ...comun,
        tarea,
        mensajes: [{ rol: "user", texto: "Di «hola» y nada más." }],
      });
      await Array.fromAsync(flujo); // consume el flujo completo
      return (await resultado).consumo;
    });

    await probar(`${nombre} · estructurada`, async () => {
      const r = await generarEstructurado({
        ...comun,
        tarea,
        esquema: esquemaMinimo,
        mensajes: [{ rol: "user", texto: "Devuelve un saludo corto en el campo saludo." }],
      });
      return r.consumo;
    });
  }

  console.log(`\n${correctas} de ${total} OK · costo total ${formatoUsd(costoTotal)}`);
  process.exitCode = correctas === total ? 0 : 1;
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => cerrarConexion());
