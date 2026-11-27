import type { CatalogoDatos, ClaveCatalogo } from "@/src/dominio/tipos";

// CatalogoDatos (RN-22). Fuente: docs/guiones/situacion.md, sección 4
// (versión 1). Si el guion cambia, se transcribe de nuevo aquí.

const situacion = (
  c: Omit<ClaveCatalogo, "fase" | "naturaleza" | "opciones" | "condicion" | "unidad"> &
    Partial<Pick<ClaveCatalogo, "opciones" | "condicion" | "unidad">>,
): ClaveCatalogo => ({
  fase: "SITUACION",
  // Todas las claves de Situación son hechos (RN-12).
  naturaleza: "HECHO",
  opciones: null,
  condicion: null,
  unidad: null,
  ...c,
});

// RN-20: estas claves no aplican cuando el negocio todavía no tiene clientes.
const conClientes = { clave: "situacion.tieneClientes", distintoDe: "AUN_NO" };

export const catalogo: CatalogoDatos = [
  situacion({
    clave: "situacion.tieneClientes",
    tema: "clientes",
    tipo: "opcion",
    opciones: ["AUN_NO", "POCOS_IRREGULARES", "ESTABLES", "PRODUCTO_NUEVO"],
    obligatoria: true,
    casillas: ["GENERAL"],
    capas: ["ficha", "embudo"],
    descripcion:
      "AUN_NO: todavía no vende. POCOS_IRREGULARES: vende, pero poco o sin regularidad. " +
      "ESTABLES: tiene clientes fijos o frecuentes. PRODUCTO_NUEVO: ya tiene clientes y va a " +
      "lanzar un producto o servicio nuevo",
  }),
  situacion({
    clave: "situacion.productos",
    tema: "oferta",
    tipo: "lista",
    obligatoria: true,
    casillas: ["GENERAL"],
    capas: ["ficha", "personas", "piezas"],
    descripcion: "Productos o servicios principales que vende o venderá",
  }),
  situacion({
    clave: "situacion.productoEstrella",
    tema: "oferta",
    tipo: "texto",
    obligatoria: false,
    casillas: ["GENERAL"],
    capas: ["ficha", "piezas"],
    descripcion: "El producto que más vende o del que más se enorgullece",
  }),
  situacion({
    clave: "situacion.ticketPromedio",
    tema: "oferta",
    tipo: "cantidad",
    unidad: "moneda local por compra",
    obligatoria: true,
    casillas: ["CONVERSION"],
    capas: ["ficha", "embudo"],
    descripcion: "Lo que gasta (o espera que gaste) un cliente en una compra",
  }),
  situacion({
    clave: "situacion.clientesActuales",
    tema: "publico",
    tipo: "texto",
    obligatoria: true,
    condicion: conClientes,
    casillas: ["GENERAL"],
    capas: ["ficha", "personas"],
    descripcion: "Quién le compra hoy",
  }),
  situacion({
    clave: "situacion.clienteDeseado",
    tema: "publico",
    tipo: "texto",
    obligatoria: true,
    casillas: ["ALCANCE"],
    capas: ["ficha", "personas"],
    descripcion: "A quién le gustaría venderle",
  }),
  situacion({
    clave: "situacion.competidores",
    tema: "competencia",
    tipo: "lista",
    obligatoria: true,
    casillas: ["GENERAL"],
    capas: ["ficha", "personas"],
    descripcion: "Negocios o alternativas a los que va el cliente si no le compra a él",
  }),
  situacion({
    clave: "situacion.comparacionCompetencia",
    tema: "competencia",
    tipo: "texto",
    obligatoria: false,
    casillas: ["GENERAL"],
    capas: ["ficha"],
    descripcion: "En qué le gana o le ganan a la competencia, solo si lo dice",
  }),
  situacion({
    clave: "situacion.canalesActuales",
    tema: "canales",
    tipo: "lista",
    obligatoria: true,
    casillas: ["ALCANCE", "INTERACCION"],
    capas: ["ficha", "calendario"],
    descripcion: "Dónde tiene presencia hoy: redes, mapas, local, web, etc.",
  }),
  situacion({
    clave: "situacion.canalPrincipalVentas",
    tema: "canales",
    tipo: "texto",
    obligatoria: true,
    condicion: conClientes,
    casillas: ["CONVERSION"],
    capas: ["ficha", "embudo"],
    descripcion: "Por dónde le llega la mayoría de las ventas o pedidos",
  }),
  situacion({
    clave: "situacion.seguidores",
    tema: "numeros",
    tipo: "cantidad",
    unidad: "personas",
    obligatoria: true,
    casillas: ["ALCANCE"],
    capas: ["ficha", "embudo"],
    descripcion: "Seguidores en su red principal",
  }),
  situacion({
    clave: "situacion.interaccionesMes",
    tema: "numeros",
    tipo: "cantidad",
    unidad: "mensajes o consultas al mes",
    obligatoria: true,
    casillas: ["INTERACCION"],
    capas: ["ficha", "embudo"],
    descripcion: "Mensajes, consultas o comentarios que recibe en un mes",
  }),
  situacion({
    clave: "situacion.ventasMes",
    tema: "numeros",
    tipo: "cantidad",
    unidad: "ventas o pedidos al mes",
    obligatoria: true,
    condicion: conClientes,
    casillas: ["CONVERSION"],
    capas: ["ficha", "embudo"],
    descripcion: "Ventas o pedidos en un mes normal",
  }),
  situacion({
    clave: "situacion.clientesQueRepiten",
    tema: "numeros",
    tipo: "cantidad",
    unidad: "% de clientes",
    obligatoria: true,
    condicion: conClientes,
    casillas: ["FIDELIZACION"],
    capas: ["ficha", "embudo"],
    descripcion: "Porcentaje aproximado de clientes que vuelven a comprar",
  }),
  situacion({
    clave: "situacion.observaciones",
    tema: null,
    tipo: "lista",
    obligatoria: false,
    casillas: ["GENERAL"],
    capas: ["ficha"],
    descripcion:
      "Datos útiles que no encajan en otra clave, con las palabras del dueño " +
      '(ej.: "las redes las maneja mi sobrino")',
  }),
];

export function clavesDeFase(fase: ClaveCatalogo["fase"]): ClaveCatalogo[] {
  return catalogo.filter((c) => c.fase === fase);
}
