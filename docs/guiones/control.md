# Guion y catálogo de Control

*Versión 1 · Rebanada 3 · Mismo formato y reglas que `situacion.md` (secciones 4 y 5)*

Solo se preguntan límites reales (RN-21). Los indicadores por etapa los propone la Fase 2 (RN-48).

## 1. Datos del guion

| Campo | Valor |
| --- | --- |
| `fase` | `CONTROL` |
| `propositoGuion` | Saber qué mide hoy el dueño, con qué lo mide y cada cuánto podrá revisar resultados |
| `maxTurnos` | 6 |
| `maxRepreguntas` | 2 por clave |

## 2. Primera pregunta (fija, sin IA)

| Trato | Texto |
| --- | --- |
| `USTED` | ¿Hoy revisa de alguna forma cómo le va al negocio, por ejemplo las ventas o los seguidores? |
| `TU` | ¿Hoy revisas de alguna forma cómo le va al negocio, por ejemplo las ventas o los seguidores? |

Sugerencias:

1. Sí, cuento las ventas del día en la caja.
2. Miro los seguidores de vez en cuando.
3. No, la verdad no reviso nada.

La primera pregunta apunta a la clave `control.queMideHoy`.

## 3. Temas

| Orden | `id` | Nombre visible | Guía para el entrevistador |
| --- | --- | --- | --- |
| 1 | `medicion` | Qué revisa hoy | La cubre la primera pregunta. Si revisa algo, el entrevistador puede preguntar dónde lo mira |
| 2 | `revision` | Cada cuánto revisará | Cada cuánto podrá sentarse a mirar los resultados del plan |

## 4. Catálogo

| Clave | Tema | Tipo | Unidad u opciones | Oblig. | Naturaleza | Casillas RACE | La usan | Descripción para el extractor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `control.queMideHoy` | medicion | texto | — | Sí | HECHO | General | control | Qué revisa hoy del negocio; puede ser "nada" |
| `control.herramientas` | medicion | lista | — | No | HECHO | General | control | Dónde lo mira: caja, cuaderno, estadísticas de Instagram, Excel… |
| `control.frecuenciaRevision` | revision | opcion | `SEMANAL`, `QUINCENAL`, `MENSUAL` | Sí | DECISION | General | control | Cada cuánto revisará resultados |
