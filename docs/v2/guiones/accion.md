# Guion y catálogo de Acción (v2)

*Versión 1 · Borrador para revisar · Mismo formato que `situacion.md` (v2)*

Según PR Smith, la acción es el detalle de la táctica: quién hace qué, cuándo, y si existen las habilidades. Solo se preguntan límites reales (RN-21). El calendario lo genera la Fase 2.

## 1. Datos del guion

| Campo | Valor |
| --- | --- |
| `fase` | `ACCION` |
| `propositoGuion` | Saber cuándo empieza el plan, quién produce y con cuánto tiempo real, a qué ritmo puede publicar sin agotarse, quién aprueba y qué fechas importan |
| `maxTurnos` | 6: 3 preguntas base y hasta 3 repreguntas |
| `maxRepreguntas` | 1 por clave |

## 2. Pregunta fija (sin IA)

### Pregunta 14 · Cuándo empieza (botones y caja de texto)

| Trato | Texto |
| --- | --- |
| `USTED` | ¿Cuándo le gustaría empezar? |
| `TU` | ¿Cuándo te gustaría empezar? |

Botones. Cada uno guarda `accion.fechaInicio` con su etiqueta como valor y como cita (RE-24):

1. Esta semana
2. La próxima semana
3. El próximo mes

**Caja de texto,** para una fecha exacta («el 15 de enero»). Esa respuesta pasa por el extractor.

**Nota:** el Excel solo prellena la fecha cuando `fechaInicio` es una fecha completa (RN-62). Con un botón, el consultor la escribe al descargar el Excel, como hoy con las respuestas vagas.

## 3. Temas

| Orden | `id` | Nombre visible | Pregunta | Claves |
| --- | --- | --- | --- | --- |
| 1 | `inicio` | Cuándo empieza | 14 (botones) | `fechaInicio` |
| 2 | `ritmo` | Tiempo y ritmo | 15 (IA) | `horasSemana`, `quienProduce`, `frecuencia` |
| 3 | `aprobacion` | Aprobación y fechas | 16 (IA) | `quienAprueba`, `fechasEspeciales` |

### Pregunta 15 · Tiempo y ritmo (`ritmo`)

| Trato | Texto |
| --- | --- |
| `USTED` | La semana pasada, ¿cuánto tiempo le dedicó a sus redes y quién lo hizo? Con eso en mente, ¿cuántas publicaciones por semana puede sostener sin agotarse? |
| `TU` | La semana pasada, ¿cuánto tiempo le dedicaste a tus redes y quién lo hizo? Con eso en mente, ¿cuántas publicaciones por semana puedes sostener sin agotarte? |

**Guía:**

- Lo real primero y la decisión después.
- Las sugerencias combinan horas y frecuencias realistas, por ejemplo: «Unas 2 horas, lo hice yo; puedo sostener 3 por semana».
- Si no tiene clientes o nunca ha publicado, la pregunta parte de cuánto tiempo tendría por semana.

*Saca: las horas, quién produce y la frecuencia.*

### Pregunta 16 · Aprobación y fechas (`aprobacion`)

| Trato | Texto |
| --- | --- |
| `USTED` | ¿Alguien tiene que aprobar las publicaciones antes de salir? ¿Y hay fechas o temporadas en que vende más? |
| `TU` | ¿Alguien tiene que aprobar las publicaciones antes de salir? ¿Y hay fechas o temporadas en que vendes más? |

**Guía:** «Ninguna» es una respuesta válida para las fechas.

*Saca: quién aprueba y las fechas especiales.*

## 4. Catálogo

| Clave | Tema | Tipo | Unidad u opciones | Oblig. | Naturaleza | Casillas RACE | La usan | Descripción para el extractor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `accion.fechaInicio` (fija) | inicio | texto | — | Sí | DECISION | General | calendario | Cuándo quiere empezar. Se responde con botones o con una fecha |
| `accion.horasSemana` | ritmo | cantidad | horas por semana | Sí | HECHO | General | calendario | Horas que le dedicó a sus redes la semana pasada o, si nunca ha publicado, las que tendría por semana |
| `accion.quienProduce` | ritmo | texto | — | Sí | HECHO | General | ficha, calendario | Quién hizo o hará el contenido |
| `accion.frecuencia` (fija) | ritmo | cantidad | publicaciones por semana | Sí | DECISION | General | calendario | Cuántas publicaciones por semana puede sostener sin agotarse |
| `accion.quienAprueba` | aprobacion | texto | — | Sí | HECHO | General | calendario | Quién aprueba antes de publicar; puede ser «nadie» |
| `accion.fechasEspeciales` | aprobacion | lista | — | Sí | HECHO | General | calendario | Fechas o temporadas en que vende más o que importan al negocio; puede ser «ninguna» |

**Diferencias con la v1:** `horasSemana` y `quienProduce` llegan desde Táctica, junto a la frecuencia, como propone PR Smith (RE-11). Cambia su prefijo, y no rompe nada: la Fase 2 no las lee por su nombre (RE-04).
