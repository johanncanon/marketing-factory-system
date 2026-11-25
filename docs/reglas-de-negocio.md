# Reglas de negocio

*Versión 1.1 · 23 de noviembre de 2026 · Nombres del código en español*

## Cómo se usa este archivo

- **Ids:** cada regla tiene un id (RN-xx). El código de `src/dominio/` y sus pruebas citan ese id. Así cada regla se puede rastrear hasta su prueba.
- **Estados:**
  - **Decidida:** la cerró el usuario.
  - **Supuesto:** es una propuesta que se usa mientras el usuario no la corrija.
  - **Pendiente:** se cierra antes de la rebanada indicada. Mientras siga pendiente, Claude Code no la implementa: pregunta.
- **Cambios:** Claude Code puede proponer cambios a este archivo, pero no los aplica sin aprobación.

## A. Producto y operación

| Id | Regla | Estado | Rebanada |
| --- | --- | --- | --- |
| RN-01 | El sistema genera planes de marketing para pymes y minipymes, tanto nuevas como con clientes | Decidida | — |
| RN-02 | En el MVP corre solo en local, con un solo usuario (el consultor) y sin cuentas | Decidida | — |
| RN-03 | La Fase 1 la llena el consultor junto con su cliente, el dueño del negocio | Decidida | — |
| RN-04 | Las preguntas se dirigen al dueño, en lenguaje llano. Las sugerencias numéricas van en rangos ("menos de 10 ventas al mes"), no en cifras exactas | Supuesto (sale de RN-03) | 1 |
| RN-05 | El trato (tú o usted) se configura por proyecto | Pendiente | 1 |
| RN-06 | La pantalla de la entrevista muestra solo la conversación. La matriz y los costos van en un panel que abre el consultor | Pendiente | 1 |
| RN-07 | Antes de usar el sistema con un cliente, se le avisa que su información la procesa un proveedor de IA (Anthropic) | Pendiente | Antes del primer cliente |

## B. Fase 1: entrevista

| Id | Regla | Estado | Rebanada |
| --- | --- | --- | --- |
| RN-10 | SOSTAC es la ruta (6 fases, en orden) y RACE es la lente dentro de cada fase. No hay fase RACE aparte | Decidida | — |
| RN-11 | Cada pregunta trae 3 sugerencias y una opción de respuesta libre | Decidida | 1 |
| RN-12 | Hay un botón fijo "No sé". Si se usa, la IA propone un supuesto y lo marca como tal | Pendiente | 1 |
| RN-13 | Al tocar una sugerencia, su texto pasa a la caja de respuesta para editarlo antes de enviar | Pendiente | 1 |
| RN-14 | Las preguntas son dinámicas y siguen un guion por fase con: propósito, temas obligatorios, máximo de repreguntas y primera pregunta | Decidida | 1 |
| RN-15 | Cada turno tiene dos llamadas en orden: (1) Haiku extrae insights y temas cubiertos; (2) Sonnet, con el estado ya actualizado, escribe la siguiente pregunta en streaming | Pendiente (propuesta) | 1 |
| RN-16 | El cierre de fase lo decide el código, no la IA: se cierra cuando todos los temas están cubiertos o se llega al tope. Tope propuesto: 2 repreguntas por tema y 12 turnos por fase | Pendiente (propuesta) | 1 y 2 |
| RN-17 | Al cerrar una fase, la IA redacta el propósito refinado y el usuario lo edita o confirma antes de guardarlo | Decidida | 2 |
| RN-18 | Las respuestas crudas son de solo lectura; el propósito refinado es editable | Decidida | 2 |
| RN-19 | Editar un propósito marca el proyecto como "desactualizado". Regenerar es siempre manual | Decidida | 2 |
| RN-20 | La primera pregunta es "¿ya tienes clientes?". Opciones propuestas: aún no, pocos o irregulares, estables, producto nuevo en un negocio existente | Pregunta: Decidida. Opciones: Pendiente | 3 |
| RN-21 | En Acción y Control solo se preguntan los límites reales (tiempo, equipo, herramientas) | Decidida | 3 |
| RN-22 | Los insights usan solo las claves del catálogo (contrato de datos); la IA no inventa claves. Cada tema del catálogo declara sus claves, su tipo, las casillas que alimenta y la capa que lo usa | Pendiente (propuesta) | 1 |

## C. Matriz de huecos

| Id | Regla | Estado | Rebanada |
| --- | --- | --- | --- |
| RN-30 | Hay una matriz de 6 fases × 4 etapas (24 casillas) por proyecto | Decidida | 3 |
| RN-31 | Estados de una casilla: vacía, a medias y completa, más "no aplica" y "supuesto" | Los 3 primeros: Decidida. Los 2 nuevos: Pendiente | 3 |
| RN-32 | El código calcula el estado de cada casilla a partir del catálogo: está completa cuando existen sus claves mínimas | Pendiente (propuesta) | 3 |
| RN-33 | Las casillas de Acción se llenan con los límites globales: una respuesta llena las cuatro. Las casillas que produce la Fase 2 se marcan así | Pendiente (propuesta) | 3 |
| RN-34 | Antes de la Fase 2 hay una ronda de preguntas solo sobre casillas vacías o a medias, con tope de preguntas | Ronda: Decidida. Tope: Pendiente | 3 |

## D. Fase 2: generación

| Id | Regla | Estado | Rebanada |
| --- | --- | --- | --- |
| RN-40 | La Fase 2 nunca lee la conversación completa | Decidida | 4 |
| RN-41 | La Fase 2 avanza por capas en orden, cada una con aprobación: ficha, personas, embudo, esqueleto, muestra, lotes y chequeo | Decidida | 4 y 5 |
| RN-42 | La ficha aprobada es la única entrada de las capas 2 a 7 | Pendiente (propuesta) | 4 |
| RN-43 | Corregir una capa marca como desactualizadas las capas siguientes. Amplía RN-19 | Pendiente (propuesta) | 4 |
| RN-44 | Cada capa se aprueba o se corrige con una instrucción que la regenera | Pendiente (propuesta) | 4 |
| RN-45 | Las etapas del embudo son siempre las 4 de RACE. Hay 3 a 5 pilares que atraviesan las etapas. La capa 3 es una tabla pilar × etapa, con fechas y pesos | Pendiente (propuesta) | 4 |
| RN-46 | Cada etapa tiene semana de inicio, semana de fin y peso. Secuencial y paralelo son solo valores distintos | Decidida | 4 |
| RN-47 | Una fila del esqueleto equivale a una pieza: semana, fecha, etapa, pilar, persona, canal, formato, tema, objetivo y CTA | Pendiente (propuesta) | 4 |
| RN-48 | Los indicadores de Control se proponen y confirman en la fase Control y alimentan la hoja 6 | Pendiente (propuesta) | 4 |
| RN-49 | La muestra tiene una pieza por cada canal o formato usado, y la escribe Sonnet | Pendiente (propuesta) | 5 |
| RN-50 | Las piezas se redactan en lotes por etapa o por mes, nunca todas de golpe. Se generan solo las filas sin pieza y se pasan los ganchos ya usados | Lotes: Decidida. El resto: Pendiente | 5 |
| RN-51 | Las piezas tienen una estructura común más campos propios de cada formato. En el MVP, el blog se entrega como brief | Pendiente (propuesta) | 5 |
| RN-52 | El chequeo estructural lo hace el código. El semántico lo hace la IA: si le habla a la persona, si corresponde a la etapa y si hace afirmaciones que la ficha no respalda | Pendiente (propuesta) | 5 |
| RN-53 | Solo se reescriben con Sonnet las piezas que fallan el chequeo, con un intento como máximo. Si vuelven a fallar, quedan para revisión humana | Escalada: Decidida. Máximo: Pendiente | 5 |
| RN-54 | Cada pieza indica de qué dato guardado viene (trazabilidad) | Decidida | 5 |
| RN-55 | Los copys siguen el tono de marca y de la persona. El "español neutro tipo manual" aplica a la interfaz y a los documentos | Pendiente | 5 |
| RN-56 | El modo corto genera una sola etapa y unas 8 piezas | Decidida | 5 |

## E. Entregable

| Id | Regla | Estado | Rebanada |
| --- | --- | --- | --- |
| RN-60 | El Excel de 6 hojas lo genera el código con ExcelJS, sin IA | Decidida | 6 |
| RN-61 | La hoja 5 incluye las columnas "origen" y "resultado del chequeo" | Pendiente (propuesta: sí) | 6 |

## F. IA y costos

| Id | Regla | Estado | Rebanada |
| --- | --- | --- | --- |
| RN-70 | Solo se usa Anthropic. Cada tarea define modelo, esfuerzo y máximo de tokens en un archivo de configuración | Modelos: Decidida. Esfuerzo y máximos: Supuesto | 0b |
| RN-71 | El tope es por proyecto, 5 USD por defecto. Se revisa antes de cada llamada con el costo máximo estimado | Tope: Decidida. Revisión previa: Supuesto | 0b |
| RN-72 | Todo consumo se registra en `LlamadaIa` con 4 tipos de tokens (entrada, salida, escritura y lectura de caché) | Supuesto | 0b |
| RN-73 | Ninguna prueba automática llama a la API real. Solo `npm run probar:ia` gasta | Supuesto | 0a y 0b |

## G. Datos

| Id | Regla | Estado | Rebanada |
| --- | --- | --- | --- |
| RN-80 | Las copias de seguridad se hacen con `pg_dump`. El volumen de Docker no es un respaldo | Decidida | 0a |
| RN-81 | Los costos se guardan en micro-dólares enteros | Supuesto | 0b |
