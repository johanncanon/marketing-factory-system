# Guion y catálogo de Objetivos

*Versión 1 · Rebanada 3 · Mismo formato y reglas que `situacion.md` (secciones 4 y 5)*

## 1. Datos del guion

| Campo | Valor |
| --- | --- |
| `fase` | `OBJETIVOS` |
| `propositoGuion` | Saber qué quiere lograr el dueño, en cuánto tiempo y qué es lo más urgente, con una meta concreta por etapa del cliente |
| `maxTurnos` | 12 |
| `maxRepreguntas` | 2 por clave |

## 2. Primera pregunta (fija, sin IA)

| Trato | Texto |
| --- | --- |
| `USTED` | ¿Qué es lo más importante que quiere lograr con este plan? |
| `TU` | ¿Qué es lo más importante que quieres lograr con este plan? |

Sugerencias:

1. Que más gente conozca el negocio.
2. Vender más cada mes.
3. Que mis clientes vuelvan más seguido.

La primera pregunta apunta a la clave `objetivos.metaPrincipal`.

## 3. Temas

| Orden | `id` | Nombre visible | Guía para el entrevistador |
| --- | --- | --- | --- |
| 1 | `meta` | Meta principal | La cubre la primera pregunta. Después pregunta en cuántos meses quiere verla cumplida |
| 2 | `prioridad` | Lo más urgente | Qué necesita primero: que lo conozcan, que le escriban, vender o que los clientes vuelvan. Dilo con esas palabras, nunca con los nombres de las etapas |
| 3 | `metas` | Metas con número | Una meta por pregunta, con número y fecha si es posible. Usa los números de Situación para sugerir rangos realistas. Si no sabe, no insistas |

## 4. Catálogo

| Clave | Tema | Tipo | Unidad u opciones | Oblig. | Naturaleza | Casillas RACE | La usan | Descripción para el extractor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `objetivos.metaPrincipal` | meta | texto | — | Sí | DECISION | General | ficha, embudo | Lo más importante que quiere lograr con el plan |
| `objetivos.plazoPlan` | meta | cantidad | meses | Sí | DECISION | General | ficha, embudo, calendario | En cuántos meses quiere ver resultados |
| `objetivos.etapaPrioritaria` | prioridad | opcion | `ALCANCE`, `INTERACCION`, `CONVERSION`, `FIDELIZACION` | Sí | DECISION | General | embudo | `ALCANCE`: que más gente lo conozca. `INTERACCION`: que más gente le escriba o pregunte. `CONVERSION`: vender más. `FIDELIZACION`: que los clientes vuelvan |
| `objetivos.metaAlcance` | metas | texto | — | Sí | DECISION | Alcance | ficha, embudo, control | Meta para que más gente lo conozca (ej.: seguidores), con número y fecha si los dice |
| `objetivos.metaInteraccion` | metas | texto | — | Sí | DECISION | Interacción | ficha, embudo, control | Meta de mensajes, consultas o comentarios |
| `objetivos.metaConversion` | metas | texto | — | Sí | DECISION | Conversión | ficha, embudo, control | Meta de ventas o pedidos |
| `objetivos.metaFidelizacion` | metas | texto | — | Sí | DECISION | Fidelización | ficha, embudo, control | Meta de clientes que vuelven o recomiendan |

Ninguna clave tiene condición: todas se aplican siempre.
