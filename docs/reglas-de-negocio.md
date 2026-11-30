# Reglas de negocio

*Versión 1.8 · 30 de noviembre de 2026 · Excel por módulos (RN-60 a RN-62)*

## Cómo se usa este archivo

- **Ids:** cada regla tiene un id (RN-xx). El código de `src/dominio/` y sus pruebas citan ese id. Así cada regla se puede rastrear hasta su prueba.
- **Estados:**
  - **Decidida:** la cerró el usuario.
  - **Supuesto:** es una propuesta que se usa mientras el usuario no la corrija.
  - **Pendiente:** se cierra antes de la rebanada indicada. Mientras siga pendiente, Claude Code no la implementa: pregunta.
- **Cambios:** Claude Code puede proponer cambios a este archivo, pero no los aplica sin aprobación.
- **Estados de un dato:** no confundir con los de una casilla de la matriz. Un dato estructurado vale `RESPONDIDO`, `DESCONOCIDO`, `NO_APLICA` o `SUPUESTO`.

## A. Producto y operación

| Id | Regla | Estado | Rebanada |
| --- | --- | --- | --- |
| RN-01 | El sistema genera planes de marketing para pymes y minipymes, tanto nuevas como con clientes | Decidida | — |
| RN-02 | En el MVP corre solo en local, con un solo usuario (el consultor) y sin cuentas | Decidida | — |
| RN-03 | La Fase 1 la llena el consultor junto con su cliente, el dueño del negocio | Decidida | — |
| RN-04 | Las preguntas se dirigen al dueño en lenguaje llano y piden una sola cosa, con un máximo de 25 palabras y sin la jerga listada en `docs/guiones/situacion.md`. Las sugerencias numéricas van en rangos, pero el dueño puede dar una cifra exacta. El código revisa la jerga y la longitud y guarda un aviso para el consultor | Decidida | 1a |
| RN-05 | El trato (tú o usted) se elige al crear cada proyecto, con "usted" por defecto. Aplica solo a la entrevista: el tono de la marca con sus clientes se decide en Estrategia (RN-55) | Decidida | 1a y 1b |
| RN-06 | Durante la entrevista siempre se ve el avance ("3 de 6 temas"). Hay un panel del consultor, cerrado por defecto, con los datos extraídos y sus citas, los avisos y los costos. La matriz se suma ahí en la rebanada 3 | Decidida | 1b |
| RN-07 | Antes de usar el sistema con un cliente, se le avisa que su información la procesa un proveedor de IA (Anthropic) | Pendiente | Antes del primer cliente |

## B. Fase 1: entrevista

| Id | Regla | Estado | Rebanada |
| --- | --- | --- | --- |
| RN-10 | SOSTAC es la ruta (6 fases, en orden) y RACE es la lente dentro de cada fase. No hay fase RACE aparte | Decidida | — |
| RN-11 | Cada pregunta trae 3 sugerencias y una opción de respuesta libre | Decidida | 1a |
| RN-12 | Hay un botón fijo "No sé". Si la clave preguntada es un hecho, queda como `DESCONOCIDO`, sin llamar a la IA. Un `DESCONOCIDO` se repregunta una sola vez, de forma más fácil (opciones amplias o ejemplos), y el entrevistador elige el momento. Si sigue sin saberlo, la clave queda cerrada. Si una clave con naturaleza `DECISION` queda como "No sé" (botón o extracción), se guarda como `SUPUESTO` sin valor. Un `SUPUESTO` no se repregunta: cuenta para cerrar la fase igual que una clave desconocida y deja su tema a medias. Al cerrar la fase, el borrador del propósito propone un valor para cada supuesto en una línea "Supuesto: …" (y no lo nombra en "Pendiente: …"). Confirmar el propósito acepta los supuestos tal como queden escritos | Decidida | 1a y 3 |
| RN-13 | Tocar una sugerencia agrega su texto al final de la caja, sin borrar lo escrito. Enter envía y Shift+Enter hace salto de línea. Se guarda qué sugerencias se usaron | Decidida | 1b |
| RN-14 | Las preguntas son dinámicas y siguen un guion por fase con: propósito, temas, máximo de repreguntas, tope de turnos y primera pregunta. La primera pregunta es fija y no usa IA | Decidida | 1a |
| RN-15 | Cada turno sigue cinco pasos: (1) se guarda la respuesta; (2) Haiku extrae solo pares clave-valor con su cita; (3) el código calcula la cobertura y si la fase cierra; (4) si no cierra, Sonnet elige 1 o 2 claves de la lista de permitidas que arma el código y escribe la pregunta con 3 sugerencias, en streaming; (5) se guarda. Este cambio modifica la tabla de modelos original: Haiku ya no marca los temas cubiertos | Decidida | 1a |
| RN-16 | La cobertura y el cierre los calcula el código. Una clave está resuelta si vale `RESPONDIDO` o `NO_APLICA`; desconocida si vale `DESCONOCIDO` y ya se repreguntó (RN-12), y agotada si se preguntó 3 veces (1 + 2 repreguntas) sin resolverse. Un tema está cubierto cuando todas sus claves obligatorias aplicables están respondidas o no aplican, y a medias si las que faltan son desconocidas o están agotadas. La fase cierra cuando todas las claves están resueltas o desconocidas, cuando no quedan claves permitidas o cuando se llega al tope de turnos del guion (15 en Situación). En la rebanada 1 solo se avisa "Situación completa"; el cierre formal llega en la rebanada 2 | Decidida | 1a |
| RN-17 | Cuando la fase cierra (RN-16), la IA redacta de inmediato un borrador del propósito refinado, en streaming, con la tarea `fase.propositoRefinado`. Usa solo los datos vigentes de la fase y sus mensajes. Máximo 150 palabras, en tercera persona y lenguaje llano, sin la jerga del guion. Lo desconocido se dice como desconocido y no se inventa nada. Si quedaron claves sin resolver, las nombra al final en una línea "Pendiente: …". El consultor puede editar el borrador, pedir "Redactar de nuevo" o confirmarlo. Solo al confirmar queda como definitivo | Decidida | 2 |
| RN-18 | Las respuestas de la entrevista son de solo lectura. El propósito refinado se puede editar, también después de confirmado | Decidida | 2 |
| RN-19 | Editar un propósito confirmado marca el proyecto como "desactualizado", y regenerar es siempre manual. Se implementa en la rebanada 4, cuando exista algo de la Fase 2 que pueda quedar desactualizado | Decidida | 4 |
| RN-20 | La primera pregunta es "¿su/tu negocio ya tiene clientes?" y su respuesta se guarda en uno de cuatro valores: `AUN_NO`, `POCOS_IRREGULARES`, `ESTABLES` o `PRODUCTO_NUEVO`. Si vale `AUN_NO`, el código marca como `NO_APLICA` las claves que lo exigen en el catálogo | Decidida | 1a |
| RN-21 | En Acción y Control solo se preguntan los límites reales (tiempo, equipo, herramientas) | Decidida | 3 |
| RN-22 | Los datos estructurados usan solo las claves del catálogo y la IA no inventa claves. El extractor recibe el catálogo completo disponible, extrae solo lo dicho, guarda las palabras del dueño y adjunta una cita literal; el código descarta el dato si la cita no aparece en la respuesta. No convierte unidades: lo que no encaja va a `observaciones`. Si una clave se repite, manda el último valor y el anterior queda en el historial; la excepción es `observaciones`, que se acumulan. Un dato se marca `tentativo` solo si la respuesta muestra duda (una cifra aproximada no es duda). Si el dueño explica por qué no sabe algo, la explicación va a `observaciones`. Cada dato se guarda en la fase de su clave, aunque el dueño lo diga en otra fase | Decidida | 1a y 3 |
| RN-23 | Los fallos no bloquean la entrevista. Si la extracción falla, se reintenta una vez; si vuelve a fallar, la entrevista sigue y el mensaje queda `SIN_EXTRAER` para reprocesarlo. Si falla la pregunta, aparece "Reintentar" y la respuesta del dueño ya está guardada | Decidida | 1a y 1b |
| RN-24 | La entrevista se retoma donde quedó: al reabrir el proyecto se ven la misma pregunta pendiente y sus mismas sugerencias | Decidida | 1b |
| RN-25 | Al confirmar el propósito de una fase aparece el botón "Continuar con <siguiente fase>". El avance muestra "Fase N de 6". Al confirmar Control se muestra "Entrevista completa". No se pueden saltar fases. Una fase confirmada no se reabre: se corrige editando su propósito | Decidida | 3 |

## C. Matriz de huecos

| Id | Regla | Estado | Rebanada |
| --- | --- | --- | --- |
| RN-30 | Hay una matriz de 6 fases × 4 etapas (24 casillas) por proyecto | Aplazada: después del primer plan completo, solo si el uso lo pide. Mientras tanto, la línea 'Pendiente:' de cada propósito cumple la función de la ronda de huecos | — |
| RN-31 | Estados de una casilla: vacía, a medias y completa, más "no aplica" y "supuesto" | Aplazada: después del primer plan completo, solo si el uso lo pide. Mientras tanto, la línea 'Pendiente:' de cada propósito cumple la función de la ronda de huecos | — |
| RN-32 | El código calcula el estado de cada casilla a partir del catálogo: está completa cuando existen sus claves mínimas | Aplazada: después del primer plan completo, solo si el uso lo pide. Mientras tanto, la línea 'Pendiente:' de cada propósito cumple la función de la ronda de huecos | — |
| RN-33 | Las casillas de Acción se llenan con los límites globales: una respuesta llena las cuatro. Las casillas que produce la Fase 2 se marcan así | Aplazada: después del primer plan completo, solo si el uso lo pide. Mientras tanto, la línea 'Pendiente:' de cada propósito cumple la función de la ronda de huecos | — |
| RN-34 | Antes de la Fase 2 hay una ronda de preguntas solo sobre casillas vacías o a medias, con tope de preguntas | Aplazada: después del primer plan completo, solo si el uso lo pide. Mientras tanto, la línea 'Pendiente:' de cada propósito cumple la función de la ronda de huecos | — |
| RN-35 | Los datos `DESCONOCIDO` no se vuelven a preguntar en la ronda de huecos. Cómo se reflejan en la matriz se define en la rebanada 3 | No preguntar: Decidida. Matriz: Pendiente | 3 |

## D. Fase 2: generación

| Id | Regla | Estado | Rebanada |
| --- | --- | --- | --- |
| RN-40 | La Fase 2 nunca lee la conversación completa | Decidida | 4 |
| RN-41 | La Fase 2 avanza por capas en orden, cada una con aprobación: ficha, personas, embudo, esqueleto, muestra, lotes y chequeo | Decidida | 4 y 5 |
| RN-42 | La Fase 2 arranca cuando la entrevista está completa. La capa 1 (ficha) la genera la IA con los datos vigentes y los propósitos confirmados de las 6 fases. Tiene una sección por fase, más "Supuestos" y "Pendientes", y tres listas: pilares, canales y formatos, que la IA propone y se aprueban con la ficha. Una vez aprobada, la ficha es la única entrada de las capas 2 a 4, junto con las capas aprobadas anteriores. Para validar, el código lee además tres datos de la entrevista (RN-45 y RN-47) | Decidida | 4 |
| RN-43 | Cada capa tiene estado `BORRADOR`, `APROBADA` o `DESACTUALIZADA`. Regenerar una capa deja desactualizadas las siguientes. Editar un propósito confirmado deja desactualizadas todas las capas (RN-19). Una capa desactualizada se regenera a mano, y la siguiente no se puede generar hasta aprobarla | Decidida | 4 |
| RN-44 | Cada capa se aprueba o se regenera, con una instrucción opcional. En el MVP no hay edición directa del contenido | Decidida | 4 |
| RN-45 | El embudo tiene siempre las 4 etapas de RACE. Cada etapa tiene semana de inicio y de fin, peso, qué se busca, los pilares que usa (tomados de la lista de la ficha) y su indicador (RN-48). Las semanas del plan son `round(meses × 52 / 12)`, con meses = `max` de `objetivos.plazoPlan` (o `min` si `max` es nulo). Si `situacion.tieneClientes` es `AUN_NO`, las etapas van una tras otra, en el orden de RACE y contiguas: Alcance empieza en la semana 1, cada etapa empieza la semana siguiente al fin de la anterior y Fidelización termina en la última semana. En cualquier otro caso, corren a la vez, de la semana 1 a la última, con distinto peso. El código valida que las semanas quepan en el plazo del plan y que los pesos sumen 100. Si `situacion.tieneClientes` u `objetivos.plazoPlan` no tienen valor (`SUPUESTO`, `DESCONOCIDO` o `NO_APLICA`), el embudo no se genera y la pantalla dice qué dato falta | Decidida | 4 |
| RN-46 | Cada etapa tiene semana de inicio, semana de fin y peso. Secuencial y paralelo son solo valores distintos | Decidida | 4 |
| RN-47 | Una fila del calendario es una pieza: semana, etapa, pilar, persona, canal, formato, tema, objetivo y llamado a la acción. Cada semana tiene tantas filas como la frecuencia definida en Acción: el `min` de `accion.frecuencia`, que debe ser un entero mayor o igual a 1; si no lo es o no tiene valor, el esqueleto no se genera y la pantalla dice qué dato falta. Pilares, canales y formatos salen de las listas de la ficha, y la persona, de las personas aprobadas. La etapa de cada fila debe estar activa esa semana según el embudo aprobado. No hay fechas exactas: la semana 1 empieza en la fecha de inicio de Acción | Decidida | 4 |
| RN-48 | Los indicadores los propone la IA dentro de la capa del embudo, uno por etapa, con su meta (de Objetivos), herramienta y frecuencia de revisión (de Control). Se aprueban junto con el embudo, y la hoja 6 del Excel los toma de ahí | Decidida | 4 |
| RN-49 | La muestra tiene una pieza por cada combinación de canal y formato usada en el esqueleto. La escribe Sonnet (`plan.muestras`) y se aprueba como capa 5 antes de redactar el resto | Decidida | 5 |
| RN-50 | Las piezas se redactan con Haiku (`plan.piezas`) en lotes por mes (4 semanas del plan), nunca todas de golpe. Se generan solo las filas sin pieza y se pasan los ganchos ya usados | Decidida | 5 |
| RN-51 | Estructura común: idea central, gancho, cuerpo, CTA y hashtags, más los campos propios de cada formato. La IA ubica cada formato de la ficha en uno de 6 tipos fijos: CARRUSEL (diapositivas), VIDEO (escenas y duración en segundos), IMAGEN (texto sobre la imagen), TEXTO (solo lo común), CORREO (asunto y preencabezado) y BLOG. En el MVP, el blog se entrega como brief: título, palabras clave y subtítulos | Decidida | 5 |
| RN-52 | El código revisa la estructura. Sonnet (`plan.chequeo`), más capaz que el modelo que redacta, revisa si la pieza le habla a su persona, si corresponde a su etapa y si afirma algo que la ficha no respalda. Como respaldo, el revisor recibe la ficha y los datos de la marca con sus citas, lo mismo que recibió el redactor | Decidida | 5 |
| RN-53 | Solo se reescriben con Sonnet (`plan.reescritura`) las piezas que fallan el chequeo, con un intento como máximo. Si vuelven a fallar, quedan para revisión humana. Si la reescritura falla por algo técnico (respuesta cortada o rechazo), el intento cuenta y la pieza también queda para revisión humana | Decidida | 5 |
| RN-54 | Cada pieza indica de qué dato guardado viene (trazabilidad) | Decidida | 5 |
| RN-55 | El tono de cada pieza parte del tono y el trato (tú o usted) de la marca, tomados de la entrevista, y se ajusta al tono de su buyer persona | Decidida | 5 |
| RN-56 | El modo corto genera una sola etapa y unas 8 piezas | Decidida | 5 |
| RN-57 | Entre 1 y 3 buyer personas, cada una con nombre (del arquetipo, no de una persona real: representa a un grupo con sus distintos dolores), descripción, necesidades, dolores, objeciones, canales y tono | Decidida | 4 |

## E. Entregable

| Id | Regla | Estado | Rebanada |
| --- | --- | --- | --- |
| RN-60 | El Excel lo genera el código con ExcelJS, sin IA | Decidida | 6 |
| RN-61 | La hoja de piezas trae todas las piezas vigentes, aunque no estén todas revisadas, con sus columnas de origen, estado y resultado del chequeo | Decidida | 6 |
| RN-62 | El Excel se arma por módulos. Esencial (ficha, buyer personas, embudo y control) va siempre y se ofrece con el embudo aprobado. Calendario y Piezas son opcionales y se ofrecen cuando están disponibles: el calendario con el esqueleto aprobado y las piezas con al menos una pieza vigente. Si va el calendario sin las piezas y la muestra está aprobada, se agrega la hoja "Muestra". El calendario muestra la fecha de inicio de cada semana cuando el consultor da una fecha exacta al descargar; el campo viene prellenado si `accion.fechaInicio` se puede leer como fecha completa (día, mes y año), y sin fecha solo va el número de semana. El archivo se llama `Plan-<proyecto>-<módulos>-<AAAA-MM-DD>.xlsx` | Decidida | 6 |

## F. IA y costos

| Id | Regla | Estado | Rebanada |
| --- | --- | --- | --- |
| RN-70 | Solo se usa Anthropic. Cada tarea define modelo, esfuerzo y máximo de tokens en un archivo de configuración | Modelos: Decidida. Esfuerzo y máximos: Supuesto | 0b |
| RN-71 | El tope es por proyecto, 5 USD por defecto. Se revisa antes de cada llamada con el costo máximo estimado | Tope: Decidida. Revisión previa: Supuesto | 0b |
| RN-72 | Todo consumo se registra en `LlamadaIa` con 4 tipos de tokens (entrada, salida, escritura y lectura de caché) | Supuesto | 0b |
| RN-73 | Ninguna prueba automática llama a la API real. Solo gastan, y siempre con permiso, `npm run probar:ia`, `npm run evaluar:extraccion` y `npm run entrevista:consola` | Supuesto | 0a, 0b y 1a |
| RN-74 | Cuando el proyecto llega al 80 % del tope, el panel del consultor muestra un aviso, para que el freno nunca sorprenda en plena entrevista | Decidida | 1a y 1b |

## G. Datos

| Id | Regla | Estado | Rebanada |
| --- | --- | --- | --- |
| RN-80 | Las copias de seguridad se hacen con `pg_dump`. El volumen de Docker no es un respaldo | Decidida | 0a |
| RN-81 | Los costos se guardan en micro-dólares enteros | Supuesto | 0b |
