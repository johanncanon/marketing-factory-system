import {
  esquemaValorCantidad,
  esquemaValorLista,
  esquemaValorTexto,
  type CatalogoDatos,
  type ClaveCatalogo,
  type DatoGuardado,
  type DatoNuevo,
  type EstadoDato,
  type Fase,
  type GuionFase,
} from "./tipos";

// Reglas de la entrevista (rebanada 1a) como funciones puras: no leen la
// hora, el entorno, la base de datos ni la IA.

// DESCONOCIDA: el dueño no lo sabe y ya se repreguntó. SUPUESTA: es una
// decisión que el dueño no sabe; no se repregunta. Las dos cuentan para
// cerrar la fase, pero no para cubrir el tema (RN-12, RN-16).
export type EstadoClave = "RESUELTA" | "DESCONOCIDA" | "SUPUESTA" | "PENDIENTE" | "AGOTADA";
export type EstadoTema = "CUBIERTO" | "A_MEDIAS" | "PENDIENTE";
export type MotivoCierre = "TODO_RESUELTO" | "SIN_CLAVES_PERMITIDAS" | "TOPE_TURNOS";
export type Cierre = { cierra: true; motivo: MotivoCierre } | { cierra: false; motivo: null };

// RN-04: largo máximo de una pregunta.
export const MAX_PALABRAS_PREGUNTA = 25;
// RN-12: cita que se guarda cuando el dueño usa el botón "No sé".
export const CITA_NO_SE = "No sé";
// RN-74: desde este porcentaje del tope se avisa al consultor.
export const PORCENTAJE_AVISO_GASTO = 80;

// RN-22: compara textos sin mayúsculas, tildes ni espacios extra.
export function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

// RN-22: si una clave se repite, manda el último valor; los anteriores
// quedan en el historial. Recibe los datos en cualquier orden.
export function datosVigentes<T extends Pick<DatoGuardado, "clave" | "creadoEn">>(
  datos: T[],
): Record<string, T> {
  const ordenados = datos
    .map((dato, indice) => ({ dato, indice }))
    .sort(
      (a, b) => a.dato.creadoEn.getTime() - b.dato.creadoEn.getTime() || a.indice - b.indice,
    );
  const vigentes: Record<string, T> = {};
  for (const { dato } of ordenados) vigentes[dato.clave] = dato;
  return vigentes;
}

type Vigentes = Record<string, Pick<DatoNuevo, "estado" | "valor">>;

// RN-20: una clave con condición no aplica cuando la clave de la que depende
// vale exactamente la opción excluida. Sin respuesta o DESCONOCIDO, aplica.
export function clavesNoAplican(catalogo: CatalogoDatos, vigentes: Vigentes): string[] {
  return catalogo
    .filter((c) => {
      if (!c.condicion) return false;
      const dato = vigentes[c.condicion.clave];
      return dato?.estado === "RESPONDIDO" && dato.valor === c.condicion.distintoDe;
    })
    .map((c) => c.clave);
}

const estadosQueResuelven: EstadoDato[] = ["RESPONDIDO", "NO_APLICA"];

// RN-12: un DESCONOCIDO se repregunta una sola vez; desde la segunda vez que
// se pregunta, queda cerrado.
export const VECES_PARA_CERRAR_DESCONOCIDO = 2;

// RN-16: una clave está resuelta si vale RESPONDIDO o NO_APLICA (dicho por el
// dueño o por condición); desconocida si vale DESCONOCIDO y ya se repreguntó
// (RN-12); supuesta si vale SUPUESTO, sin repreguntar (RN-12), y agotada si se preguntó 1 + máximo de repreguntas veces sin
// resolverse. `preguntas` trae las claves de cada pregunta ya hecha.
export function estadoClaves(p: {
  catalogo: CatalogoDatos;
  fase: Fase;
  vigentes: Vigentes;
  preguntas: string[][];
  maxRepreguntas: number;
}): Record<string, EstadoClave> {
  const noAplican = new Set(clavesNoAplican(p.catalogo, p.vigentes));
  const vecesPreguntada = new Map<string, number>();
  for (const claves of p.preguntas) {
    for (const clave of new Set(claves)) {
      vecesPreguntada.set(clave, (vecesPreguntada.get(clave) ?? 0) + 1);
    }
  }
  const estados: Record<string, EstadoClave> = {};
  for (const c of p.catalogo.filter((c) => c.fase === p.fase)) {
    const dato = p.vigentes[c.clave];
    const veces = vecesPreguntada.get(c.clave) ?? 0;
    if (noAplican.has(c.clave) || (dato && estadosQueResuelven.includes(dato.estado))) {
      estados[c.clave] = "RESUELTA";
    } else if (dato?.estado === "SUPUESTO") {
      estados[c.clave] = "SUPUESTA";
    } else if (dato?.estado === "DESCONOCIDO" && veces >= VECES_PARA_CERRAR_DESCONOCIDO) {
      estados[c.clave] = "DESCONOCIDA";
    } else if (veces >= 1 + p.maxRepreguntas) {
      estados[c.clave] = "AGOTADA";
    } else {
      estados[c.clave] = "PENDIENTE";
    }
  }
  return estados;
}

function obligatoriasDeFase(catalogo: CatalogoDatos, fase: Fase): ClaveCatalogo[] {
  return catalogo.filter((c) => c.fase === fase && c.obligatoria);
}

// RN-16: el entrevistador solo puede elegir claves obligatorias, aplicables,
// no resueltas y no agotadas. Respeta el orden del catálogo.
export function clavesPermitidas(
  catalogo: CatalogoDatos,
  fase: Fase,
  estados: Record<string, EstadoClave>,
): string[] {
  return obligatoriasDeFase(catalogo, fase)
    .filter((c) => estados[c.clave] === "PENDIENTE")
    .map((c) => c.clave);
}

// Estados que cierran una clave sin cubrir su tema (RN-12, RN-16).
const estadosCerradosSinCubrir: EstadoClave[] = ["AGOTADA", "DESCONOCIDA", "SUPUESTA"];

// RN-16: un tema está cubierto cuando todas sus claves obligatorias
// aplicables están respondidas o no aplican, y a medias si las que faltan
// son desconocidas, supuestas (RN-12) o están agotadas.
export function estadoTemas(
  guion: GuionFase,
  catalogo: CatalogoDatos,
  estados: Record<string, EstadoClave>,
): Record<string, EstadoTema> {
  const resultado: Record<string, EstadoTema> = {};
  for (const tema of guion.temas) {
    const claves = obligatoriasDeFase(catalogo, guion.fase).filter((c) => c.tema === tema.id);
    const faltan = claves.filter((c) => estados[c.clave] !== "RESUELTA");
    if (faltan.length === 0) resultado[tema.id] = "CUBIERTO";
    else if (faltan.every((c) => estadosCerradosSinCubrir.includes(estados[c.clave]))) {
      resultado[tema.id] = "A_MEDIAS";
    }
    else resultado[tema.id] = "PENDIENTE";
  }
  return resultado;
}

// RN-16: la fase cierra cuando todo está resuelto (respondido, sin aplicar,
// desconocido tras repreguntar o supuesto, RN-12), cuando no quedan claves permitidas o al
// llegar al tope de turnos (preguntas hechas, con la primera).
export function debeCerrarFase(p: {
  guion: GuionFase;
  catalogo: CatalogoDatos;
  estados: Record<string, EstadoClave>;
  turnos: number;
}): Cierre {
  const obligatorias = obligatoriasDeFase(p.catalogo, p.guion.fase);
  const cierran: EstadoClave[] = ["RESUELTA", "DESCONOCIDA", "SUPUESTA"];
  if (obligatorias.every((c) => cierran.includes(p.estados[c.clave]))) {
    return { cierra: true, motivo: "TODO_RESUELTO" };
  }
  if (clavesPermitidas(p.catalogo, p.guion.fase, p.estados).length === 0) {
    return { cierra: true, motivo: "SIN_CLAVES_PERMITIDAS" };
  }
  if (p.turnos >= p.guion.maxTurnos) {
    return { cierra: true, motivo: "TOPE_TURNOS" };
  }
  return { cierra: false, motivo: null };
}

// RN-22: la cita debe aparecer literal en la respuesta (sin distinguir
// mayúsculas, tildes ni espacios extra).
export function citaValida(cita: string, respuesta: string): boolean {
  const c = normalizarTexto(cita);
  return c.length > 0 && normalizarTexto(respuesta).includes(c);
}

// RN-22: el dato usa una clave del catálogo y, si está respondido, su valor
// cumple el tipo de esa clave. Si no, se descarta igual que una cita inválida.
export function valorValido(dato: DatoNuevo, catalogo: CatalogoDatos): boolean {
  const clave = catalogo.find((c) => c.clave === dato.clave);
  if (!clave) return false;
  if (dato.estado !== "RESPONDIDO") return true;
  switch (clave.tipo) {
    case "texto":
      return esquemaValorTexto.safeParse(dato.valor).success;
    case "lista":
      return esquemaValorLista.safeParse(dato.valor).success;
    case "cantidad":
      return esquemaValorCantidad.safeParse(dato.valor).success;
    case "opcion":
      return typeof dato.valor === "string" && (clave.opciones ?? []).includes(dato.valor);
  }
}

// RN-12: "No sé" deja las claves preguntadas sin llamar a la IA: un hecho
// queda DESCONOCIDO y una decisión queda SUPUESTO, sin valor.
export function datosPorNoSe(claves: string[], catalogo: CatalogoDatos): DatoNuevo[] {
  const desconocidos = claves
    .filter((clave) => catalogo.some((c) => c.clave === clave))
    .map((clave): DatoNuevo => ({ clave, estado: "DESCONOCIDO", valor: null, cita: CITA_NO_SE, tentativo: false }));
  return aplicarSupuestos(desconocidos, catalogo);
}

// RN-12: un DESCONOCIDO sobre una decisión (por el botón o por la
// extracción) se guarda como SUPUESTO sin valor. Los hechos no cambian.
export function aplicarSupuestos(datos: DatoNuevo[], catalogo: CatalogoDatos): DatoNuevo[] {
  return datos.map((d) => {
    const naturaleza = catalogo.find((c) => c.clave === d.clave)?.naturaleza;
    if (d.estado !== "DESCONOCIDO" || naturaleza !== "DECISION") return d;
    return { ...d, estado: "SUPUESTO", valor: null, tentativo: false };
  });
}

// RN-22: cada dato se guarda en la fase de su clave, aunque el dueño lo diga
// en otra fase. Los grupos siguen el orden en que aparece cada fase; las
// claves que no están en el catálogo se descartan.
export function agruparPorFase(
  datos: DatoNuevo[],
  catalogo: CatalogoDatos,
): { fase: Fase; datos: DatoNuevo[] }[] {
  const grupos = new Map<Fase, DatoNuevo[]>();
  for (const d of datos) {
    const fase = catalogo.find((c) => c.clave === d.clave)?.fase;
    if (!fase) continue;
    grupos.set(fase, [...(grupos.get(fase) ?? []), d]);
  }
  return [...grupos].map(([fase, datosFase]) => ({ fase, datos: datosFase }));
}

export const CLAVE_OBSERVACIONES = "situacion.observaciones";

// RN-22: las observaciones se acumulan en vez de reemplazarse: lo nuevo se
// suma a la lista vigente, sin repetir elementos.
export function combinarObservaciones(
  nuevos: DatoNuevo[],
  vigentes: Record<string, Pick<DatoNuevo, "estado" | "valor">>,
): DatoNuevo[] {
  const anterior = vigentes[CLAVE_OBSERVACIONES];
  if (anterior?.estado !== "RESPONDIDO" || !Array.isArray(anterior.valor)) return nuevos;
  const previos = anterior.valor;
  return nuevos.map((d) => {
    if (d.clave !== CLAVE_OBSERVACIONES || !Array.isArray(d.valor)) return d;
    const vistos = new Set(previos.map(normalizarTexto));
    const agregados = d.valor.filter((v) => !vistos.has(normalizarTexto(v)));
    return { ...d, valor: [...previos, ...agregados] };
  });
}

function contarPalabras(texto: string): number {
  return texto.split(/\s+/).filter((p) => p.length > 0).length;
}

function jergaEn(texto: string, jerga: string[]): string[] {
  const normal = normalizarTexto(texto);
  return jerga.filter((termino) => {
    const t = normalizarTexto(termino).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^\\p{L}\\p{N}])${t}($|[^\\p{L}\\p{N}])`, "u").test(normal);
  });
}

// RN-04: avisos para el consultor si la pregunta o sus sugerencias usan jerga
// o si la pregunta pasa de 25 palabras. No bloquean la entrevista.
export function revisarPregunta(
  pregunta: string,
  sugerencias: string[],
  jerga: string[],
): string[] {
  const avisos: string[] = [];
  for (const termino of jergaEn(pregunta, jerga)) {
    avisos.push(`Jerga en la pregunta: "${termino}"`);
  }
  sugerencias.forEach((s, i) => {
    for (const termino of jergaEn(s, jerga)) {
      avisos.push(`Jerga en la sugerencia ${i + 1}: "${termino}"`);
    }
  });
  const palabras = contarPalabras(pregunta);
  if (palabras > MAX_PALABRAS_PREGUNTA) {
    avisos.push(`La pregunta tiene ${palabras} palabras (máximo ${MAX_PALABRAS_PREGUNTA})`);
  }
  return avisos;
}

// RN-74: avisa desde el 80 % del tope. Enteros en micro-USD (RN-81).
export function avisoDeGasto(gastadoMicroUsd: number, topeMicroUsd: number): boolean {
  return gastadoMicroUsd * 100 >= topeMicroUsd * PORCENTAJE_AVISO_GASTO;
}

// Reúne el cálculo de cobertura de una fase (RN-16, RN-20, RN-22).
export function coberturaFase<T extends DatoGuardado>(p: {
  guion: GuionFase;
  catalogo: CatalogoDatos;
  datos: T[];
  preguntas: string[][];
}) {
  const vigentes = datosVigentes(p.datos);
  const estados = estadoClaves({
    catalogo: p.catalogo,
    fase: p.guion.fase,
    vigentes,
    preguntas: p.preguntas,
    maxRepreguntas: p.guion.maxRepreguntas,
  });
  return {
    vigentes,
    estados,
    permitidas: clavesPermitidas(p.catalogo, p.guion.fase, estados),
    temas: estadoTemas(p.guion, p.catalogo, estados),
    noAplican: clavesNoAplican(p.catalogo, vigentes),
    cierre: debeCerrarFase({
      guion: p.guion,
      catalogo: p.catalogo,
      estados,
      turnos: p.preguntas.length,
    }),
  };
}
