// RN-73: sin red ni base de datos. La puerta de IA, la BD y la carga de la
// fase están simuladas con una memoria local.
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PropositoGuardado } from "@/src/bd/propositos";
import type { MensajeEntrevista } from "@/src/bd/mensajes";
import type { EstadoClave } from "@/src/dominio/entrevista";
import type { DatoGuardado } from "@/src/dominio/tipos";

type Respuesta = { valor: string } | { error: Error };

const simulado = vi.hoisted(() => ({
  proposito: null as PropositoGuardado | null,
  cierra: true,
  estados: {} as Record<string, EstadoClave>,
  vigentes: {} as Record<string, DatoGuardado>,
  mensajes: [] as MensajeEntrevista[],
  respuesta: null as Respuesta | null,
  llamadas: [] as Record<string, unknown>[],
}));

vi.mock("@/src/servicios/entrevista", () => ({
  cargarFase: async () => ({
    mensajes: simulado.mensajes,
    datos: Object.values(simulado.vigentes),
    cobertura: {
      vigentes: simulado.vigentes,
      estados: simulado.estados,
      cierre: simulado.cierra ? { cierra: true, motivo: "TODO_RESUELTO" } : { cierra: false, motivo: null },
    },
  }),
  mensajesValidos: (mensajes: MensajeEntrevista[]) => mensajes.filter((m) => m.estado === "LISTO"),
}));

vi.mock("@/src/bd/propositos", () => ({
  obtenerProposito: async () => (simulado.proposito ? { ...simulado.proposito } : null),
  guardarBorrador: async (_p: string, _f: string, texto: string) => {
    simulado.proposito = { texto, estado: "BORRADOR", confirmadoEn: null };
  },
  confirmarProposito: async (_p: string, _f: string, texto: string, ahora: Date) => {
    simulado.proposito = { texto, estado: "CONFIRMADO", confirmadoEn: ahora };
  },
  actualizarTexto: async (_p: string, _f: string, texto: string) => {
    if (simulado.proposito) simulado.proposito = { ...simulado.proposito, texto };
  },
}));

const consumo = { entrada: 1, salida: 1, escrituraCache: 0, lecturaCache: 0, costoMicroUsd: 100, llamadaIaId: "l1" };

vi.mock("@/src/ia/puerta", () => ({
  transmitirTexto: async (p: Record<string, unknown>) => {
    simulado.llamadas.push(p);
    const siguiente = simulado.respuesta;
    if (!siguiente) throw new Error("No hay respuesta simulada");
    const r: Respuesta = siguiente;
    async function* flujo() {
      if ("valor" in r) {
        for (const parte of r.valor.split(/(?<= )/)) yield parte;
      }
    }
    const resultado = "error" in r ? Promise.reject(r.error) : Promise.resolve({ valor: r.valor, consumo });
    resultado.catch(() => {});
    return { flujo: flujo(), resultado };
  },
}));

const { confirmarProposito, editarProposito, redactarProposito, transmitirProposito } = await import("./proposito");
const { ErrorRechazoIa, ErrorRespuestaTruncada } = await import("@/src/ia/errores");
type EventoProposito = import("./proposito").EventoProposito;

const P = "proyecto-1";
const BORRADOR = "El negocio es una cafetería de barrio. No sabe cuántos clientes atiende al mes.";

async function leerEventos(flujo: ReadableStream<Uint8Array>): Promise<EventoProposito[]> {
  const texto = await new Response(flujo).text();
  return texto
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => JSON.parse(l) as EventoProposito);
}

beforeEach(() => {
  simulado.proposito = null;
  simulado.cierra = true;
  simulado.estados = {};
  simulado.vigentes = {};
  simulado.mensajes = [];
  simulado.respuesta = null;
  simulado.llamadas = [];
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("redactarProposito", () => {
  it("RN-17: transmite el borrador y lo guarda como BORRADOR", async () => {
    simulado.respuesta = { valor: `${BORRADOR}\n` };
    const eventos = await leerEventos(transmitirProposito(P));
    const textos = eventos.filter((e) => e.tipo === "texto").map((e) => e.delta);
    expect(textos.length).toBeGreaterThan(1);
    expect(textos.join("")).toBe(`${BORRADOR}\n`);
    expect(eventos.at(-1)).toEqual({ tipo: "fin", texto: BORRADOR });
    expect(simulado.proposito).toEqual({ texto: BORRADOR, estado: "BORRADOR", confirmadoEn: null });
    expect(simulado.llamadas[0]).toMatchObject({
      tarea: "fase.propositoRefinado",
      versionPrompt: "fase.propositoRefinado@1",
    });
  });

  it("RN-17: un texto vacío no se guarda", async () => {
    simulado.respuesta = { valor: "   " };
    const eventos = await leerEventos(transmitirProposito(P));
    expect(eventos.at(-1)).toMatchObject({ tipo: "error" });
    expect(simulado.proposito).toBeNull();
  });

  it("RN-17: una respuesta truncada no se guarda como válida", async () => {
    simulado.respuesta = { error: new ErrorRespuestaTruncada("fase.propositoRefinado") };
    const eventos = await leerEventos(transmitirProposito(P));
    expect(eventos.at(-1)).toMatchObject({ tipo: "error" });
    expect(simulado.proposito).toBeNull();
  });

  it("RN-17: un rechazo no se guarda y conserva el borrador anterior", async () => {
    simulado.proposito = { texto: "Anterior", estado: "BORRADOR", confirmadoEn: null };
    simulado.respuesta = { error: new ErrorRechazoIa("fase.propositoRefinado") };
    const r = await redactarProposito(P);
    await expect(r.resultado).rejects.toBeInstanceOf(ErrorRechazoIa);
    expect(simulado.proposito.texto).toBe("Anterior");
  });

  it("RN-17: no redacta mientras la fase siga abierta", async () => {
    simulado.cierra = false;
    simulado.respuesta = { valor: BORRADOR };
    await expect(redactarProposito(P)).rejects.toThrow("no ha cerrado");
    expect(simulado.llamadas).toHaveLength(0);
  });

  it("RN-17: no redacta sobre un propósito confirmado", async () => {
    simulado.proposito = { texto: "Definitivo", estado: "CONFIRMADO", confirmadoEn: new Date() };
    simulado.respuesta = { valor: BORRADOR };
    await expect(redactarProposito(P)).rejects.toThrow("confirmado");
    expect(simulado.llamadas).toHaveLength(0);
    expect(simulado.proposito.texto).toBe("Definitivo");
  });

  it("RN-17: el prompt recibe los datos vigentes y las claves sin resolver", async () => {
    simulado.estados = {
      "situacion.tieneClientes": "RESUELTA",
      "situacion.productos": "DESCONOCIDA",
    };
    simulado.vigentes = {
      "situacion.tieneClientes": {
        id: "d1",
        clave: "situacion.tieneClientes",
        estado: "RESPONDIDO",
        valor: "ESTABLES",
        cita: "Sí",
        tentativo: false,
        mensajeOrigenId: "m2",
        creadoEn: new Date(),
      },
    };
    simulado.respuesta = { valor: BORRADOR };
    await (await redactarProposito(P)).resultado;
    const llamada = simulado.llamadas[0] as { sistema: { variable: string } };
    expect(llamada.sistema.variable).toContain("ESTABLES");
    const [, sinResolver] = llamada.sistema.variable.split("Claves sin resolver:");
    expect(sinResolver).toContain("situacion.productos");
    expect(sinResolver).not.toContain("situacion.tieneClientes");
  });
});

describe("confirmarProposito y editarProposito", () => {
  it("RN-17: confirmar guarda el texto editado como definitivo", async () => {
    simulado.proposito = { texto: BORRADOR, estado: "BORRADOR", confirmadoEn: null };
    const ahora = new Date(2026, 10, 27);
    await confirmarProposito(P, "  Texto editado.  ", ahora);
    expect(simulado.proposito).toEqual({ texto: "Texto editado.", estado: "CONFIRMADO", confirmadoEn: ahora });
  });

  it("RN-18: editar un propósito confirmado conserva su estado", async () => {
    const confirmadoEn = new Date(2026, 10, 27);
    simulado.proposito = { texto: "Definitivo", estado: "CONFIRMADO", confirmadoEn };
    await editarProposito(P, "Definitivo, corregido.");
    expect(simulado.proposito).toEqual({ texto: "Definitivo, corregido.", estado: "CONFIRMADO", confirmadoEn });
  });

  it("RN-18: no se confirma ni se edita un propósito que no existe o un texto vacío", async () => {
    await expect(confirmarProposito(P, "Algo")).rejects.toThrow("Todavía no hay");
    await expect(editarProposito(P, "Algo")).rejects.toThrow("Todavía no hay");
    simulado.proposito = { texto: "Definitivo", estado: "CONFIRMADO", confirmadoEn: new Date() };
    await expect(editarProposito(P, "   ")).rejects.toThrow("vacío");
    expect(simulado.proposito.texto).toBe("Definitivo");
  });
});
