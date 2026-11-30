// RN-73: sin red ni base de datos. La puerta de IA, la BD y la carga de la
// fase están simuladas con una memoria local.
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PropositoGuardado } from "@/src/bd/propositos";
import type { MensajeEntrevista } from "@/src/bd/mensajes";
import type { EstadoClave } from "@/src/dominio/entrevista";
import type { DatoGuardado } from "@/src/dominio/tipos";

type Respuesta = { valor: string } | { error: Error };

const simulado = vi.hoisted(() => ({
  fase: "SITUACION" as "SITUACION" | "ESTRATEGIA",
  // Fase con la que se guardó el último propósito.
  faseGuardada: null as string | null,
  proposito: null as PropositoGuardado | null,
  cierra: true,
  estados: {} as Record<string, EstadoClave>,
  vigentes: {} as Record<string, DatoGuardado>,
  mensajes: [] as MensajeEntrevista[],
  respuesta: null as Respuesta | null,
  llamadas: [] as Record<string, unknown>[],
  // Capas de la Fase 2 (rebanada 4): estado por capa.
  entregables: {} as Record<string, string>,
}));

vi.mock("@/src/servicios/entrevista", async () => {
  const { guiones } = await import("@/src/config/guiones");
  const faseEnCurso = async () => ({ fase: simulado.fase, guion: guiones[simulado.fase] });
  return {
    faseEnCurso,
    cargarFase: async () => ({
      ...(await faseEnCurso()),
      mensajes: simulado.mensajes,
      datos: Object.values(simulado.vigentes),
      cobertura: {
        vigentes: simulado.vigentes,
        estados: simulado.estados,
        cierre: simulado.cierra ? { cierra: true, motivo: "TODO_RESUELTO" } : { cierra: false, motivo: null },
      },
    }),
    mensajesValidos: (mensajes: MensajeEntrevista[]) => mensajes.filter((m) => m.estado === "LISTO"),
  };
});

vi.mock("@/src/bd/propositos", () => ({
  obtenerProposito: async () => (simulado.proposito ? { ...simulado.proposito } : null),
  guardarBorrador: async (_p: string, fase: string, texto: string) => {
    simulado.faseGuardada = fase;
    simulado.proposito = { texto, estado: "BORRADOR", confirmadoEn: null };
  },
  confirmarProposito: async (_p: string, _f: string, texto: string, ahora: Date) => {
    simulado.proposito = { texto, estado: "CONFIRMADO", confirmadoEn: ahora };
  },
  actualizarTexto: async (_p: string, fase: string, texto: string) => {
    simulado.faseGuardada = fase;
    if (simulado.proposito) simulado.proposito = { ...simulado.proposito, texto };
  },
}));

vi.mock("@/src/bd/entregables", () => ({
  listarEntregables: async () =>
    Object.entries(simulado.entregables).map(([capa, estado]) => ({ capa, estado })),
  desactualizarEntregables: async (_p: string, capas: string[]) => {
    for (const capa of capas) simulado.entregables[capa] = "DESACTUALIZADA";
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
  simulado.fase = "SITUACION";
  simulado.faseGuardada = null;
  simulado.proposito = null;
  simulado.cierra = true;
  simulado.estados = {};
  simulado.vigentes = {};
  simulado.mensajes = [];
  simulado.respuesta = null;
  simulado.llamadas = [];
  simulado.entregables = {};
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
      versionPrompt: "fase.propositoRefinado@2",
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

  it("RN-12: el prompt recibe las claves supuestas, que no van en Pendiente", async () => {
    simulado.fase = "ESTRATEGIA";
    simulado.estados = { "estrategia.tonoMarca": "SUPUESTA", "estrategia.pilares": "DESCONOCIDA" };
    simulado.respuesta = { valor: BORRADOR };
    await (await redactarProposito(P)).resultado;
    const llamada = simulado.llamadas[0] as { sistema: { variable: string } };
    const [antes, sinResolver] = llamada.sistema.variable.split("Claves sin resolver:");
    const [, supuestas] = antes.split("Claves supuestas:");
    expect(supuestas).toContain("estrategia.tonoMarca");
    expect(sinResolver).toContain("estrategia.pilares");
    expect(sinResolver).not.toContain("estrategia.tonoMarca");
    expect(simulado.faseGuardada).toBe("ESTRATEGIA");
  });

  it("RN-17: el prompt usa solo los datos de la fase, aunque haya datos de otras", async () => {
    simulado.fase = "ESTRATEGIA";
    const base = { estado: "RESPONDIDO" as const, cita: "x", tentativo: false, mensajeOrigenId: "m1", creadoEn: new Date() };
    simulado.vigentes = {
      "estrategia.tonoMarca": { ...base, id: "d1", clave: "estrategia.tonoMarca", valor: "cercano" },
      "situacion.productos": { ...base, id: "d2", clave: "situacion.productos", valor: ["empanadas"] },
    };
    simulado.respuesta = { valor: BORRADOR };
    await (await redactarProposito(P)).resultado;
    const llamada = simulado.llamadas[0] as { sistema: { variable: string } };
    expect(llamada.sistema.variable).toContain("cercano");
    expect(llamada.sistema.variable).not.toContain("empanadas");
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
    await editarProposito(P, "SITUACION", "Definitivo, corregido.");
    expect(simulado.proposito).toEqual({ texto: "Definitivo, corregido.", estado: "CONFIRMADO", confirmadoEn });
  });

  it("RN-18: no se confirma ni se edita un propósito que no existe o un texto vacío", async () => {
    await expect(confirmarProposito(P, "Algo")).rejects.toThrow("Todavía no hay");
    await expect(editarProposito(P, "SITUACION", "Algo")).rejects.toThrow("Todavía no hay");
    simulado.proposito = { texto: "Definitivo", estado: "CONFIRMADO", confirmadoEn: new Date() };
    await expect(editarProposito(P, "SITUACION", "   ")).rejects.toThrow("vacío");
    expect(simulado.proposito.texto).toBe("Definitivo");
  });

  it("RN-25: el propósito de una fase anterior se corrige editándolo", async () => {
    simulado.fase = "ESTRATEGIA";
    simulado.proposito = { texto: "Situación", estado: "CONFIRMADO", confirmadoEn: new Date() };
    await editarProposito(P, "SITUACION", "Situación corregida.");
    expect(simulado.faseGuardada).toBe("SITUACION");
    expect(simulado.proposito.texto).toBe("Situación corregida.");
  });

  it("RN-19: editar un propósito confirmado deja desactualizadas todas las capas", async () => {
    simulado.proposito = { texto: "Definitivo", estado: "CONFIRMADO", confirmadoEn: new Date() };
    simulado.entregables = { FICHA: "APROBADA", PERSONAS: "BORRADOR" };
    await editarProposito(P, "SITUACION", "Definitivo, corregido.");
    expect(simulado.entregables).toEqual({ FICHA: "DESACTUALIZADA", PERSONAS: "DESACTUALIZADA" });
  });

  it("RN-19: editar un borrador no toca las capas", async () => {
    simulado.proposito = { texto: BORRADOR, estado: "BORRADOR", confirmadoEn: null };
    simulado.entregables = { FICHA: "APROBADA" };
    await editarProposito(P, "SITUACION", "Borrador editado.");
    expect(simulado.entregables).toEqual({ FICHA: "APROBADA" });
  });
});
