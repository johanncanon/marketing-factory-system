# Guion y catálogo de Acción

*Versión 1 · Rebanada 3 · Mismo formato y reglas que `situacion.md` (secciones 4 y 5)*

Solo se preguntan límites reales (RN-21). El calendario lo genera la Fase 2.

## 1. Datos del guion

| Campo | Valor |
| --- | --- |
| `fase` | `ACCION` |
| `propositoGuion` | Saber cuándo empieza el plan, a qué ritmo se puede publicar, quién aprueba y qué fechas importan |
| `maxTurnos` | 8 |
| `maxRepreguntas` | 2 por clave |

## 2. Primera pregunta (fija, sin IA)

| Trato | Texto |
| --- | --- |
| `USTED` | ¿Cuándo le gustaría empezar con el plan? |
| `TU` | ¿Cuándo te gustaría empezar con el plan? |

Sugerencias:

1. Lo antes posible, este mismo mes.
2. El próximo mes.
3. Cuando abra el negocio.

La primera pregunta apunta a la clave `accion.fechaInicio`.

## 3. Temas

| Orden | `id` | Nombre visible | Guía para el entrevistador |
| --- | --- | --- | --- |
| 1 | `inicio` | Cuándo empieza | La cubre la primera pregunta |
| 2 | `ritmo` | Cada cuánto publica | Cuántas publicaciones por semana puede sostener. Sugiere rangos realistas según las horas por semana de Táctica |
| 3 | `aprobacion` | Quién aprueba | Quién da el visto bueno antes de publicar |
| 4 | `fechas` | Fechas importantes | Fechas propias del negocio (aniversario, temporada alta) y fechas comerciales comunes. "Ninguna" es una respuesta válida |

## 4. Catálogo

| Clave | Tema | Tipo | Unidad u opciones | Oblig. | Naturaleza | Casillas RACE | La usan | Descripción para el extractor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `accion.fechaInicio` | inicio | texto | — | Sí | DECISION | General | calendario | Cuándo quiere empezar |
| `accion.frecuencia` | ritmo | cantidad | publicaciones por semana | Sí | DECISION | General | calendario | Cuántas publicaciones por semana puede sostener |
| `accion.quienAprueba` | aprobacion | texto | — | Sí | HECHO | General | calendario | Quién aprueba antes de publicar |
| `accion.fechasEspeciales` | fechas | lista | — | Sí | HECHO | General | calendario | Fechas o temporadas importantes para el negocio; puede ser "ninguna" |
