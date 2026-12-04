import { describe, expect, it } from "vitest";
import { catalogo } from "@/src/config/catalogo";
import { guiones } from "@/src/config/guiones";
import { guionSituacion } from "@/src/config/guiones/situacion";
import {
  agruparPorFase,
  aplicarSupuestos,
  avisoDeGasto,
  citaValida,
  clavesNoAplican,
  clavesPermitidas,
  coberturaFase,
  combinarObservaciones,
  datosPorNoSe,
  datosVigentes,
  debeCerrarFase,
  estadoClaves,
  estadoTemas,
  normalizarTexto,
  revisarPregunta,
  valorValido,
  type EstadoClave,
} from "./entrevista";
import type { DatoGuardado, DatoNuevo } from "./tipos";

let contador = 0;
function dato(p: Partial<DatoGuardado> & Pick<DatoNuevo, "clave">): DatoGuardado {
  contador += 1;
  return {
    id: `d${contador}`,
    estado: "RESPONDIDO",
    valor: "x",
    cita: "x",
    tentativo: false,
    mensajeOrigenId: "m1",
    creadoEn: new Date(2026, 0, 1, 0, 0, contador),
    ...p,
  };
}

const obligatorias = catalogo.filter((c) => c.fase === "SITUACION" && c.obligatoria);
function todasResueltas(): Record<string, EstadoClave> {
  return Object.fromEntries(obligatorias.map((c) => [c.clave, "RESUELTA" as const]));
}

describe("normalizarTexto y citaValida", () => {
  it("RN-22: acepta la cita sin importar mayúsculas, tildes ni espacios", () => {
    expect(normalizarTexto("  Café   DE  orígen ")).toBe("cafe de origen");
    expect(citaValida("cafe de  ORIGEN", "Vendo Café de origen y pasteles.")).toBe(true);
  });

  it("RN-22: la cita puede ser la respuesta completa", () => {
    expect(citaValida("Ni idea.", "Ni idea.")).toBe(true);
  });

  it("RN-22: rechaza una cita que no está en la respuesta o que está vacía", () => {
    expect(citaValida("vendo tortas", "Vendo café de origen.")).toBe(false);
    expect(citaValida("   ", "Vendo café.")).toBe(false);
  });
});

describe("datosVigentes", () => {
  it("RN-22: el último valor de una clave manda", () => {
    const viejo = dato({ clave: "situacion.productos", valor: ["café"] });
    const nuevo = dato({ clave: "situacion.productos", valor: ["té"] });
    const otro = dato({ clave: "situacion.seguidores" });
    expect(datosVigentes([nuevo, otro, viejo])).toEqual({
      "situacion.productos": nuevo,
      "situacion.seguidores": otro,
    });
  });

  it("RN-22: con la misma fecha, manda el que viene después en la lista", () => {
    const fecha = new Date(2026, 0, 1);
    const a = dato({ clave: "situacion.productos", creadoEn: fecha, valor: ["a"] });
    const b = dato({ clave: "situacion.productos", creadoEn: fecha, valor: ["b"] });
    expect(datosVigentes([a, b])["situacion.productos"]).toBe(b);
  });

  it("RN-22: sin datos no hay vigentes", () => {
    expect(datosVigentes([])).toEqual({});
  });
});

describe("clavesNoAplican", () => {
  const condicionadas = [
    "situacion.clientesActuales",
    "situacion.canalPrincipalVentas",
    "situacion.ventasMes",
    "situacion.clientesQueRepiten",
  ];

  it("RN-20: con AUN_NO, las claves que exigen clientes no aplican", () => {
    const vigentes = { "situacion.tieneClientes": { estado: "RESPONDIDO" as const, valor: "AUN_NO" } };
    expect(clavesNoAplican(catalogo, vigentes).sort()).toEqual([...condicionadas].sort());
  });

  it("RN-20: sin respuesta o con DESCONOCIDO, todas aplican", () => {
    expect(clavesNoAplican(catalogo, {})).toEqual([]);
    const desconocido = { "situacion.tieneClientes": { estado: "DESCONOCIDO" as const, valor: null } };
    expect(clavesNoAplican(catalogo, desconocido)).toEqual([]);
  });

  it("RN-20: con otra opción, ninguna queda excluida", () => {
    const vigentes = { "situacion.tieneClientes": { estado: "RESPONDIDO" as const, valor: "ESTABLES" } };
    expect(clavesNoAplican(catalogo, vigentes)).toEqual([]);
  });
});

describe("estadoClaves y clavesPermitidas", () => {
  const base = { catalogo, fase: "SITUACION" as const, maxRepreguntas: 2 };

  it("RN-16: RESPONDIDO y NO_APLICA resuelven; lo demás queda pendiente", () => {
    const estados = estadoClaves({
      ...base,
      vigentes: {
        "situacion.productos": { estado: "RESPONDIDO", valor: ["café"] },
        "situacion.ventasMes": { estado: "NO_APLICA", valor: null },
      },
      preguntas: [],
    });
    expect(estados["situacion.productos"]).toBe("RESUELTA");
    expect(estados["situacion.ventasMes"]).toBe("RESUELTA");
    expect(estados["situacion.competidores"]).toBe("PENDIENTE");
  });

  it("RN-12: un DESCONOCIDO preguntado una vez sigue permitido para repreguntar", () => {
    const vigentes = { "situacion.seguidores": { estado: "DESCONOCIDO" as const, valor: null } };
    const estados = estadoClaves({ ...base, vigentes, preguntas: [["situacion.seguidores"]] });
    expect(estados["situacion.seguidores"]).toBe("PENDIENTE");
    expect(clavesPermitidas(catalogo, "SITUACION", estados)).toContain("situacion.seguidores");
  });

  it("RN-12: tras repreguntarlo, el DESCONOCIDO queda cerrado y ya no se permite", () => {
    const vigentes = { "situacion.seguidores": { estado: "DESCONOCIDO" as const, valor: null } };
    const preguntas = [["situacion.seguidores"], ["situacion.seguidores"]];
    const estados = estadoClaves({ ...base, vigentes, preguntas });
    expect(estados["situacion.seguidores"]).toBe("DESCONOCIDA");
    expect(clavesPermitidas(catalogo, "SITUACION", estados)).not.toContain("situacion.seguidores");
  });

  it("RN-16: una clave preguntada 3 veces sin resolverse queda agotada; 2 veces no", () => {
    const tres = [["situacion.seguidores"], ["situacion.seguidores"], ["situacion.seguidores"]];
    expect(estadoClaves({ ...base, vigentes: {}, preguntas: tres })["situacion.seguidores"]).toBe(
      "AGOTADA",
    );
    expect(
      estadoClaves({ ...base, vigentes: {}, preguntas: tres.slice(1) })["situacion.seguidores"],
    ).toBe("PENDIENTE");
  });

  it("RN-16: una clave resuelta nunca queda agotada", () => {
    const estados = estadoClaves({
      ...base,
      vigentes: { "situacion.seguidores": { estado: "RESPONDIDO", valor: { min: 1, max: 1 } } },
      preguntas: [["situacion.seguidores"], ["situacion.seguidores"], ["situacion.seguidores"]],
    });
    expect(estados["situacion.seguidores"]).toBe("RESUELTA");
  });

  it("RN-16: las permitidas son solo obligatorias pendientes; nunca opcionales, resueltas, agotadas ni sin aplicar", () => {
    const vigentes = {
      "situacion.tieneClientes": { estado: "RESPONDIDO" as const, valor: "AUN_NO" },
      "situacion.productos": { estado: "RESPONDIDO" as const, valor: ["café"] },
    };
    const preguntas = [["situacion.seguidores"], ["situacion.seguidores"], ["situacion.seguidores"]];
    const estados = estadoClaves({ ...base, vigentes, preguntas });
    expect(clavesPermitidas(catalogo, "SITUACION", estados)).toEqual([
      "situacion.ticketPromedio",
      "situacion.clienteDeseado",
      "situacion.problemaClientes",
      "situacion.preocupacionesCompra",
      "situacion.competidores",
      "situacion.canalesActuales",
      "situacion.interaccionesMes",
    ]);
  });
});

describe("estadoTemas", () => {
  it("RN-16: cubierto cuando sus obligatorias están resueltas", () => {
    expect(estadoTemas(guionSituacion, catalogo, todasResueltas()).oferta).toBe("CUBIERTO");
  });

  it("RN-16: a medias cuando lo que falta está agotado o es desconocido", () => {
    const agotada = { ...todasResueltas(), "situacion.ticketPromedio": "AGOTADA" as const };
    expect(estadoTemas(guionSituacion, catalogo, agotada).oferta).toBe("A_MEDIAS");
    const desconocida = { ...todasResueltas(), "situacion.productos": "DESCONOCIDA" as const };
    expect(estadoTemas(guionSituacion, catalogo, desconocida).oferta).toBe("A_MEDIAS");
  });

  it("RN-16: pendiente si algo falta sin estar agotado", () => {
    const estados = {
      ...todasResueltas(),
      "situacion.productos": "PENDIENTE" as const,
      "situacion.ticketPromedio": "AGOTADA" as const,
    };
    expect(estadoTemas(guionSituacion, catalogo, estados).oferta).toBe("PENDIENTE");
  });
});

describe("debeCerrarFase", () => {
  const base = { guion: guionSituacion, catalogo };

  it("RN-16: cierra cuando todo está resuelto, aunque haya desconocidos ya repreguntados", () => {
    expect(debeCerrarFase({ ...base, estados: todasResueltas(), turnos: 5 })).toEqual({
      cierra: true,
      motivo: "TODO_RESUELTO",
    });
    const estados = { ...todasResueltas(), "situacion.productos": "DESCONOCIDA" as const };
    expect(debeCerrarFase({ ...base, estados, turnos: 5 })).toEqual({
      cierra: true,
      motivo: "TODO_RESUELTO",
    });
  });

  it("RN-16: cierra cuando no quedan claves permitidas", () => {
    const estados = { ...todasResueltas(), "situacion.seguidores": "AGOTADA" as const };
    expect(debeCerrarFase({ ...base, estados, turnos: 5 })).toEqual({
      cierra: true,
      motivo: "SIN_CLAVES_PERMITIDAS",
    });
  });

  it("RN-16: cierra al llegar al tope de 17 turnos, no antes", () => {
    const estados = { ...todasResueltas(), "situacion.seguidores": "PENDIENTE" as const };
    expect(debeCerrarFase({ ...base, estados, turnos: 17 })).toEqual({
      cierra: true,
      motivo: "TOPE_TURNOS",
    });
    expect(debeCerrarFase({ ...base, estados, turnos: 16 })).toEqual({
      cierra: false,
      motivo: null,
    });
  });
});

describe("valorValido", () => {
  it("RN-22: acepta valores que cumplen el tipo de su clave", () => {
    expect(
      valorValido({ clave: "situacion.tieneClientes", estado: "RESPONDIDO", valor: "ESTABLES", cita: "x", tentativo: false }, catalogo),
    ).toBe(true);
    expect(
      valorValido({ clave: "situacion.seguidores", estado: "RESPONDIDO", valor: { min: 200, max: null }, cita: "x", tentativo: false }, catalogo),
    ).toBe(true);
    expect(
      valorValido({ clave: "situacion.productos", estado: "RESPONDIDO", valor: ["café"], cita: "x", tentativo: false }, catalogo),
    ).toBe(true);
  });

  it("RN-22: un DESCONOCIDO no necesita valor", () => {
    expect(
      valorValido({ clave: "situacion.seguidores", estado: "DESCONOCIDO", valor: null, cita: "x", tentativo: false }, catalogo),
    ).toBe(true);
  });

  it("RN-22: rechaza claves inventadas, opciones fuera de la lista y tipos equivocados", () => {
    expect(valorValido({ clave: "situacion.inventada", estado: "RESPONDIDO", valor: "x", cita: "x", tentativo: false }, catalogo)).toBe(false);
    expect(
      valorValido({ clave: "situacion.tieneClientes", estado: "RESPONDIDO", valor: "MUCHOS", cita: "x", tentativo: false }, catalogo),
    ).toBe(false);
    expect(
      valorValido({ clave: "situacion.seguidores", estado: "RESPONDIDO", valor: { min: 10, max: 5 }, cita: "x", tentativo: false }, catalogo),
    ).toBe(false);
    expect(valorValido({ clave: "situacion.productos", estado: "RESPONDIDO", valor: "café", cita: "x", tentativo: false }, catalogo)).toBe(
      false,
    );
  });
});

describe("datosPorNoSe", () => {
  it("RN-12: marca como DESCONOCIDO las claves preguntadas, con cita «No sé»", () => {
    expect(datosPorNoSe(["situacion.seguidores", "situacion.interaccionesMes"], catalogo)).toEqual([
      { clave: "situacion.seguidores", estado: "DESCONOCIDO", valor: null, cita: "No sé", tentativo: false },
      { clave: "situacion.interaccionesMes", estado: "DESCONOCIDO", valor: null, cita: "No sé", tentativo: false },
    ]);
  });

  it("RN-12: sin claves preguntadas no hay datos", () => {
    expect(datosPorNoSe([], catalogo)).toEqual([]);
  });

  it("RN-12: ignora claves que no están en el catálogo", () => {
    expect(datosPorNoSe(["situacion.inventada"], catalogo)).toEqual([]);
  });
});

describe("combinarObservaciones", () => {
  const obs = (valor: string[]): DatoNuevo => ({
    clave: "situacion.observaciones",
    estado: "RESPONDIDO",
    valor,
    cita: "x",
    tentativo: false,
  });

  it("RN-22: las observaciones nuevas se suman a las vigentes", () => {
    const vigentes = { "situacion.observaciones": obs(["lo maneja mi sobrino"]) };
    expect(combinarObservaciones([obs(["depende del producto"])], vigentes)[0].valor).toEqual([
      "lo maneja mi sobrino",
      "depende del producto",
    ]);
  });

  it("RN-22: no repite una observación que ya estaba", () => {
    const vigentes = { "situacion.observaciones": obs(["Lo maneja mi sobrino"]) };
    expect(combinarObservaciones([obs(["lo maneja mi sobrino"])], vigentes)[0].valor).toEqual([
      "Lo maneja mi sobrino",
    ]);
  });

  it("RN-22: sin observaciones previas, o con otras claves, no cambia nada", () => {
    const nuevos = [obs(["a"]), { ...obs(["café"]), clave: "situacion.productos" }];
    expect(combinarObservaciones(nuevos, {})).toEqual(nuevos);
  });
});

describe("revisarPregunta", () => {
  const jerga = guionSituacion.jergaProhibida;

  it("RN-04: una pregunta llana y corta no genera avisos", () => {
    expect(revisarPregunta("¿Qué vende principalmente?", ["Café", "Pan", "Tortas"], jerga)).toEqual([]);
  });

  it("RN-04: detecta jerga sin importar tildes ni mayúsculas, pero no dentro de otras palabras", () => {
    expect(revisarPregunta("¿Cuál es su CONVERSION?", ["Mi embudo", "Leads", "Nada"], jerga)).toEqual([
      'Jerga en la pregunta: "conversión"',
      'Jerga en la sugerencia 1: "embudo"',
      'Jerga en la sugerencia 2: "leads"',
    ]);
    // "segmentos" y "targeta" no son las palabras listadas.
    expect(revisarPregunta("¿Vende por segmentos?", ["Con targeta"], jerga)).toEqual([]);
  });

  it("RN-04: avisa si la pregunta pasa de 25 palabras", () => {
    const larga = Array.from({ length: 26 }, () => "palabra").join(" ");
    expect(revisarPregunta(larga, [], jerga)).toEqual(["La pregunta tiene 26 palabras (máximo 25)"]);
    const justa = Array.from({ length: 25 }, () => "palabra").join(" ");
    expect(revisarPregunta(justa, [], jerga)).toEqual([]);
  });
});

describe("avisoDeGasto", () => {
  it("RN-74: avisa desde el 80 % del tope", () => {
    expect(avisoDeGasto(4_000_000, 5_000_000)).toBe(true);
    expect(avisoDeGasto(4_500_000, 5_000_000)).toBe(true);
  });

  it("RN-74: justo debajo del 80 % no avisa", () => {
    expect(avisoDeGasto(3_999_999, 5_000_000)).toBe(false);
  });

  it("RN-74: sin gasto no avisa", () => {
    expect(avisoDeGasto(0, 5_000_000)).toBe(false);
  });
});

describe("coberturaFase", () => {
  it("RN-16 y RN-20: un negocio sin clientes no pregunta ventas ni clientes que vuelven", () => {
    const c = coberturaFase({
      guion: guionSituacion,
      catalogo,
      datos: [dato({ clave: "situacion.tieneClientes", valor: "AUN_NO" })],
      preguntas: [["situacion.tieneClientes"]],
    });
    expect(c.permitidas).not.toContain("situacion.ventasMes");
    expect(c.permitidas).not.toContain("situacion.clientesQueRepiten");
    expect(c.temas.clientes).toBe("CUBIERTO");
    expect(c.cierre.cierra).toBe(false);
  });
});

describe("supuestos para decisiones", () => {
  const noSe = (clave: string, estado: DatoNuevo["estado"] = "DESCONOCIDO"): DatoNuevo => ({
    clave,
    estado,
    valor: null,
    cita: "No sé",
    tentativo: false,
  });

  it("RN-12: «No sé» sobre una decisión la guarda como SUPUESTO sin valor", () => {
    expect(datosPorNoSe(["estrategia.tonoMarca"], catalogo)).toEqual([noSe("estrategia.tonoMarca", "SUPUESTO")]);
  });

  it("RN-12: en una pregunta mixta, el hecho queda DESCONOCIDO y la decisión SUPUESTO", () => {
    expect(datosPorNoSe(["tactica.horasSemana", "tactica.presupuestoMes"], catalogo)).toEqual([
      noSe("tactica.horasSemana"),
      noSe("tactica.presupuestoMes", "SUPUESTO"),
    ]);
  });

  it("RN-12: un DESCONOCIDO extraído sobre una decisión pasa a SUPUESTO sin valor", () => {
    expect(aplicarSupuestos([noSe("estrategia.tonoMarca")], catalogo)).toEqual([
      noSe("estrategia.tonoMarca", "SUPUESTO"),
    ]);
  });

  it("RN-12: los hechos desconocidos y los datos respondidos no cambian", () => {
    const respondido: DatoNuevo = { ...noSe("estrategia.tonoMarca"), estado: "RESPONDIDO", valor: "cercano" };
    const hecho = noSe("tactica.horasSemana");
    expect(aplicarSupuestos([respondido, hecho], catalogo)).toEqual([respondido, hecho]);
  });

  it("RN-12: un SUPUESTO no se repregunta: queda cerrado desde el primer «No sé»", () => {
    const estados = estadoClaves({
      catalogo,
      fase: "ESTRATEGIA",
      vigentes: { "estrategia.tonoMarca": { estado: "SUPUESTO", valor: null } },
      preguntas: [["estrategia.tonoMarca"]],
      maxRepreguntas: 2,
    });
    expect(estados["estrategia.tonoMarca"]).toBe("SUPUESTA");
    expect(clavesPermitidas(catalogo, "ESTRATEGIA", estados)).not.toContain("estrategia.tonoMarca");
  });

  it("RN-12 y RN-16: un SUPUESTO deja su tema a medias y cuenta para cerrar la fase", () => {
    const guion = guiones.ESTRATEGIA;
    const estados: Record<string, EstadoClave> = Object.fromEntries(
      catalogo.filter((c) => c.fase === "ESTRATEGIA").map((c) => [c.clave, "RESUELTA" as const]),
    );
    estados["estrategia.tonoMarca"] = "SUPUESTA";
    expect(estadoTemas(guion, catalogo, estados).estilo).toBe("A_MEDIAS");
    expect(debeCerrarFase({ guion, catalogo, estados, turnos: 3 })).toEqual({
      cierra: true,
      motivo: "TODO_RESUELTO",
    });
  });
});

describe("agruparPorFase", () => {
  const d = (clave: string): DatoNuevo => ({ clave, estado: "RESPONDIDO", valor: "x", cita: "x", tentativo: false });

  it("RN-22: cada dato va a la fase de su clave, aunque se diga en otra fase", () => {
    const grupos = agruparPorFase([d("situacion.productos"), d("tactica.presupuestoMes"), d("situacion.seguidores")], catalogo);
    expect(grupos).toEqual([
      { fase: "SITUACION", datos: [d("situacion.productos"), d("situacion.seguidores")] },
      { fase: "TACTICA", datos: [d("tactica.presupuestoMes")] },
    ]);
  });

  it("RN-22: sin datos no hay grupos", () => {
    expect(agruparPorFase([], catalogo)).toEqual([]);
  });

  it("RN-22: descarta las claves que no están en el catálogo", () => {
    expect(agruparPorFase([d("situacion.inventada")], catalogo)).toEqual([]);
  });
});
