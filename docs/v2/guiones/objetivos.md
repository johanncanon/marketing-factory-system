# Guion y catálogo de Objetivos (v2)

*Versión 1 · Borrador para revisar · Mismo formato que `situacion.md` (v2)*

## 1. Datos del guion

| Campo | Valor |
| --- | --- |
| `fase` | `OBJETIVOS` |
| `propositoGuion` | Saber qué es lo que más le urge cambiar al dueño, en cuánto tiempo y cómo se daría cuenta de que lo logró, con un número si lo tiene |
| `maxTurnos` | 4: 2 preguntas base y hasta 2 repreguntas |
| `maxRepreguntas` | 1 por clave |

## 2. Pregunta fija (sin IA)

### Pregunta 5 · Lo más urgente (botones)

| Trato | Con clientes | Sin clientes (`AUN_NO`) |
| --- | --- | --- |
| `USTED` | De todo lo que me contó, ¿qué es lo que más le urge cambiar? | De todo lo que me contó, ¿qué es lo que más le urge lograr primero? |
| `TU` | De todo lo que me contaste, ¿qué es lo que más te urge cambiar? | De todo lo que me contaste, ¿qué es lo que más te urge lograr primero? |

Botones. Cada uno guarda `objetivos.etapaPrioritaria` (RE-24):

| Etiqueta | Valor | Sin clientes |
| --- | --- | --- |
| Que más gente me conozca | `ALCANCE` | Se muestra |
| Que me escriban más | `INTERACCION` | Se muestra |
| Vender más | `CONVERSION` | Se muestra |
| Que mis clientes vuelvan | `FIDELIZACION` | No se muestra: todavía no hay clientes que vuelvan (RE-22) |

*Saca: la etapa prioritaria. La elige el dueño; nadie la deduce.*

## 3. Temas

| Orden | `id` | Nombre visible | Pregunta | Claves |
| --- | --- | --- | --- | --- |
| 1 | `urgencia` | Lo más urgente | 5 (botones) | `etapaPrioritaria` |
| 2 | `meta` | Meta y plazo | 6 (IA) | `metaPrincipal`, `plazoPlan` |

### Pregunta 6 · Meta y plazo (`meta`)

Pregunta borrador:

| Trato | Texto |
| --- | --- |
| `USTED` | ¿En cuánto tiempo le gustaría verlo, y cómo se daría cuenta de que lo logró? Por ejemplo: pasar de 5 a 10 consultas por semana. |
| `TU` | ¿En cuánto tiempo te gustaría verlo, y cómo te darías cuenta de que lo lograste? Por ejemplo: pasar de 5 a 10 consultas por semana. |

**Guía para el entrevistador:**

- «Verlo» se refiere a lo que eligió en la pregunta 5. La IA lo nombra con las palabras del botón, por ejemplo: «¿En cuánto tiempo le gustaría que más gente le escriba…?».
- El ejemplo del número se adapta a la etapa elegida y a las cifras de Situación, si las hay.
- **Meta sin número (RE-32):** si el dueño responde sin número, la repregunta lo ayuda una vez con 3 sugerencias en rangos («De 5 a 10 consultas por semana»), que salen de lo que contó en Situación. Si igual queda sin número, se sigue adelante: el propósito dirá «Pendiente: el número de la meta» y, al final de la entrevista, aparece el recordatorio.

*Saca: el plazo y la meta, con número si lo tiene. PR Smith: objetivos medibles, con número y fecha.*

## 4. Catálogo

| Clave | Tema | Tipo | Unidad u opciones | Oblig. | Naturaleza | Casillas RACE | La usan | Descripción para el extractor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `objetivos.etapaPrioritaria` | urgencia | opcion | `ALCANCE`, `INTERACCION`, `CONVERSION`, `FIDELIZACION` | Sí | DECISION | General | embudo | Lo que más le urge cambiar. Se responde con botones |
| `objetivos.metaPrincipal` | meta | texto | — | Sí | DECISION | General | ficha, embudo, control | Cómo se daría cuenta de que lo logró, con número si lo tiene (ej.: «pasar de 5 a 10 consultas por semana») |
| `objetivos.plazoPlan` (fija) | meta | cantidad | meses | Sí | DECISION | General | ficha, embudo, calendario | En cuántos meses quiere ver resultados |
| `objetivos.metaAlcance` | meta | texto | — | No | DECISION | Alcance | ficha, embudo, control | Meta para que más gente lo conozca, solo si la dice |
| `objetivos.metaInteraccion` | meta | texto | — | No | DECISION | Interacción | ficha, embudo, control | Meta de mensajes o consultas, solo si la dice |
| `objetivos.metaConversion` | meta | texto | — | No | DECISION | Conversión | ficha, embudo, control | Meta de ventas o pedidos, solo si la dice |
| `objetivos.metaFidelizacion` | meta | texto | — | No | DECISION | Fidelización | ficha, embudo, control | Meta de clientes que vuelven, solo si la dice |

**Notas:**

- `metaPrincipal` es una decisión, pero si queda sin saberse no se vuelve `SUPUESTO` con un número inventado. Queda pendiente (RE-32).
- Las cuatro metas por etapa pasan a opcionales (RE-31): el embudo y Control las proponen en la Fase 2, como hoy (RN-48).
- Ninguna clave tiene condición.
