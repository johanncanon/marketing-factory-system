// Entrevista real de Situación en la terminal, sin pantalla. Usa la API real:
// gasta y se corre solo con permiso (RN-73).
// Se ejecuta con `npm run entrevista:consola` (o `-- --tu` para tutear).
import "dotenv/config";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { cerrarConexion } from "@/src/bd/cliente";
import { crearProyecto } from "@/src/bd/proyectos";
import { normalizarTexto } from "@/src/dominio/entrevista";
import {
  estadoEntrevista,
  iniciarEntrevista,
  procesarNoSe,
  procesarRespuesta,
  siguientePregunta,
} from "@/src/servicios/entrevista";

const motivos = {
  TODO_RESUELTO: "no quedan datos por preguntar (respondidos, sin aplicar o desconocidos)",
  SIN_CLAVES_PERMITIDAS: "no quedan datos por preguntar (los que faltan se agotaron)",
  TOPE_TURNOS: "se llegó al tope de preguntas del guion",
} as const;

function formatoUsd(microUsd: number): string {
  return `${(microUsd / 1_000_000).toFixed(4)} USD`;
}

function valorTexto(valor: unknown): string {
  if (valor === null || valor === undefined) return "—";
  if (Array.isArray(valor)) return valor.join(", ");
  if (typeof valor === "object") {
    const { min, max } = valor as { min: number; max: number | null };
    if (max === null) return `${min} o más`;
    return min === max ? `${min}` : `${min} a ${max}`;
  }
  return String(valor);
}

// Valor de un dato para mostrar, con su marca de duda si la tiene (RN-22).
function datoTexto(d: { estado: string; valor: unknown; tentativo: boolean }): string {
  const valor = d.estado === "RESPONDIDO" ? valorTexto(d.valor) : d.estado;
  return d.tentativo ? `${valor} (con duda)` : valor;
}

function mostrarSugerencias(sugerencias: string[]): void {
  sugerencias.forEach((s, i) => console.log(`   ${i + 1}. ${s}`));
  console.log(`   (escribe libre, 1/2/3 para usar una sugerencia, "no sé", o "salir")`);
}

async function main() {
  const trato = process.argv.includes("--tu") ? "TU" : "USTED";
  const proyecto = await crearProyecto("Prueba consola", trato);
  console.log(`Proyecto "${proyecto.nombre}" (${proyecto.id}) · trato ${trato.toLowerCase()}\n`);
  const lector = createInterface({ input: stdin, output: stdout });

  await iniciarEntrevista(proyecto.id);
  let estado = await estadoEntrevista(proyecto.id);
  let pregunta = estado.mensajes.at(-1)!;
  let numero = 1;
  console.log(`[${numero}] ${pregunta.texto}`);
  mostrarSugerencias(pregunta.sugerencias);

  for (;;) {
    const entrada = (await lector.question("\n> ")).trim();
    if (entrada === "") continue;
    if (entrada.toLowerCase() === "salir") break;

    // Respuesta del dueño.
    let mensajeId: string;
    if (normalizarTexto(entrada).replace(/[.!¡]/g, "") === "no se") {
      mensajeId = (await procesarNoSe(proyecto.id)).mensajeId;
    } else {
      const indice = /^[123]$/.test(entrada) ? Number(entrada) : null;
      const texto = indice ? pregunta.sugerencias[indice - 1] : entrada;
      if (indice) console.log(`  (${texto})`);
      console.log("  Anotando la respuesta…");
      const r = await procesarRespuesta(proyecto.id, texto, indice ? [indice] : []);
      mensajeId = r.mensajeId;
      if (r.extraccion === "SIN_EXTRAER") console.log("  ! No se pudo extraer: queda SIN_EXTRAER.");
    }
    estado = await estadoEntrevista(proyecto.id);
    for (const d of estado.vigentes.filter((d) => d.mensajeOrigenId === mensajeId)) {
      console.log(`  + ${d.clave} = ${datoTexto(d)}  «${d.cita}»`);
    }

    // Siguiente pregunta, en streaming. Si falla, se puede reintentar (RN-23).
    let listo = false;
    let cerrada = false;
    while (!listo) {
      try {
        const s = await siguientePregunta(proyecto.id);
        if (s.tipo === "cerrada") {
          console.log(`\nSituación completa: ${motivos[s.motivo]}.`);
          cerrada = true;
          break;
        }
        stdout.write(`\n[${numero + 1}] `);
        let escrito = 0;
        for await (const parcial of s.flujo) {
          const texto = parcial.pregunta ?? "";
          if (texto.length > escrito) {
            stdout.write(texto.slice(escrito));
            escrito = texto.length;
          }
        }
        const g = await s.resultado;
        if (g.pregunta.length > escrito) stdout.write(g.pregunta.slice(escrito));
        stdout.write("\n");
        mostrarSugerencias(g.sugerencias);
        console.log(`   [consultor] claves: ${g.claves.join(", ")} · ${formatoUsd(g.costoMicroUsd)}`);
        for (const aviso of g.avisos) console.log(`   [consultor] aviso: ${aviso}`);
        estado = await estadoEntrevista(proyecto.id);
        pregunta = estado.mensajes.at(-1)!;
        numero += 1;
        listo = true;
      } catch (error) {
        console.log(`\n  ! Falló la pregunta: ${error instanceof Error ? error.message : error}`);
        const otra = await lector.question("  Enter para reintentar, o \"salir\": ");
        if (otra.trim().toLowerCase() === "salir") {
          cerrada = true;
          break;
        }
      }
    }
    if (estado.avisoGasto) console.log("   [consultor] ! El proyecto pasó el 80 % del tope de gasto.");
    if (cerrada) break;
  }
  lector.close();

  // Resumen final con los datos vigentes y su cita.
  estado = await estadoEntrevista(proyecto.id);
  console.log("\nDatos vigentes:");
  for (const d of estado.vigentes) {
    console.log(`  - ${d.clave}: ${datoTexto(d)}  «${d.cita}»`);
  }
  if (estado.noAplican.length > 0) console.log(`  No aplican (sin clientes): ${estado.noAplican.join(", ")}`);
  console.log("\nTemas:");
  for (const t of estado.temas) console.log(`  - ${t.nombreVisible}: ${t.estado}`);
  const preguntas = estado.mensajes.filter((m) => m.rol === "ASISTENTE").length;
  console.log(
    `\nPreguntas: ${preguntas} · cierre: ${estado.cierre.motivo ?? "sin cerrar"} · ` +
      `gasto del proyecto ${formatoUsd(estado.gastadoMicroUsd)} de ${formatoUsd(estado.topeMicroUsd)}`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => cerrarConexion());
