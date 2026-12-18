# Guion y catálogo de Control (v2)

*Versión 1 · Borrador para revisar · Mismo formato que `situacion.md` (v2)*

Según PR Smith, Control responde «¿vamos bien?»: qué se mide, quién lo mide y cada cuánto. Sus resultados alimentan la siguiente Situación. Solo se preguntan límites reales (RN-21). Los indicadores por etapa los propone la Fase 2 (RN-48).

## 1. Datos del guion

| Campo | Valor |
| --- | --- |
| `fase` | `CONTROL` |
| `propositoGuion` | Saber cómo se da cuenta hoy el dueño de si le va bien, con qué lo mira y cada cuánto podrá revisar el plan |
| `maxTurnos` | 3: 1 pregunta base y hasta 2 repreguntas |
| `maxRepreguntas` | 1 por clave |

## 2. Pregunta fija (sin IA)

### Pregunta 17 · Cómo sabrá si va bien (`medicion`)

| Trato | Texto |
| --- | --- |
| `USTED` | Hoy, ¿cómo se da cuenta de si le está yendo bien? ¿Y cada cuánto podría sentarse a revisar cómo va el plan? |
| `TU` | Hoy, ¿cómo te das cuenta de si te está yendo bien? ¿Y cada cuánto podrías sentarte a revisar cómo va el plan? |

Sugerencias:

1. Cuento las ventas de la semana en un cuaderno; podría revisar cada mes.
2. Miro cuántos mensajes llegan por WhatsApp; podría cada quince días.
3. La verdad no reviso nada todavía; podría hacerlo cada semana.

*Saca: qué mide, con qué lo mide y cada cuánto revisará.*

## 3. Temas

| Orden | `id` | Nombre visible | Pregunta | Claves |
| --- | --- | --- | --- | --- |
| 1 | `medicion` | Cómo sabrá si va bien | 17 (fija) | `queMideHoy`, `frecuenciaRevision` |

## 4. Catálogo

| Clave | Tema | Tipo | Unidad u opciones | Oblig. | Naturaleza | Casillas RACE | La usan | Descripción para el extractor |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `control.queMideHoy` | medicion | texto | — | Sí | HECHO | General | control | Cómo se da cuenta hoy de si le va bien; puede ser «nada» |
| `control.frecuenciaRevision` | medicion | opcion | `SEMANAL`, `QUINCENAL`, `MENSUAL` | Sí | DECISION | General | control | Cada cuánto podrá revisar cómo va el plan |
| `control.herramientas` | medicion | lista | — | No | HECHO | General | control | Dónde lo mira: caja, cuaderno, estadísticas de una red, Excel…, solo si lo nombra |
